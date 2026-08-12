const { Order, OrderItem, Product, sequelize } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const generateTrackingCode = require('../utils/trackingCode');
const { getIO } = require('../sockets/io');

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

const orderItemsInclude = [
  {
    model: OrderItem,
    as: 'items',
    include: [{ model: Product, as: 'product' }],
  },
];

async function generateUniqueTrackingCode() {
  // Colisión extremadamente improbable (alfabeto de 33 chars ^ 8), pero
  // reintentamos por seguridad en vez de asumir unicidad ciega.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateTrackingCode();
    // eslint-disable-next-line no-await-in-loop
    const existing = await Order.findOne({ where: { tracking_code: code } });
    if (!existing) return code;
  }
  throw new ApiError(500, 'No se pudo generar un código de seguimiento único');
}

const createOrder = asyncHandler(async (req, res) => {
  const { customer_name, customer_phone, customer_address, order_type, notes, items } = req.body;

  const productIds = items.map((item) => item.product_id);
  const products = await Product.findAll({ where: { id: productIds } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const missing = productIds.filter((id) => !productMap.has(id));
  if (missing.length > 0) {
    throw new ApiError(400, `Producto(s) no encontrado(s): ${missing.join(', ')}`);
  }

  const unavailable = items.filter((item) => !productMap.get(item.product_id).available);
  if (unavailable.length > 0) {
    throw new ApiError(
      400,
      `Producto(s) no disponible(s): ${unavailable.map((i) => i.product_id).join(', ')}`
    );
  }

  // Precios siempre desde la BD, nunca desde el cliente.
  let total = 0;
  const itemsToCreate = items.map((item) => {
    const product = productMap.get(item.product_id);
    const unitPrice = Number(product.price);
    const subtotal = Number((unitPrice * item.quantity).toFixed(2));
    total += subtotal;
    return {
      product_id: product.id,
      quantity: item.quantity,
      unit_price: unitPrice,
      subtotal,
    };
  });
  total = Number(total.toFixed(2));

  const trackingCode = await generateUniqueTrackingCode();

  const order = await sequelize.transaction(async (t) => {
    const createdOrder = await Order.create(
      {
        tracking_code: trackingCode,
        customer_name,
        customer_phone,
        customer_address: customer_address || null,
        order_type: order_type || 'pickup',
        status: 'pending',
        total,
        notes: notes || null,
      },
      { transaction: t }
    );

    await OrderItem.bulkCreate(
      itemsToCreate.map((item) => ({ ...item, order_id: createdOrder.id })),
      { transaction: t }
    );

    return createdOrder;
  });

  const fullOrder = await Order.findByPk(order.id, { include: orderItemsInclude });

  try {
    getIO().to('admin').emit('order:created', fullOrder);
  } catch (err) {
    // Socket.IO no debería tumbar la creación del pedido si falla el emit.
    // eslint-disable-next-line no-console
    console.error('No se pudo emitir order:created', err.message);
  }

  res.status(201).json(fullOrder);
});

const trackOrder = asyncHandler(async (req, res) => {
  const { trackingCode } = req.params;

  const order = await Order.findOne({
    where: { tracking_code: trackingCode },
    include: orderItemsInclude,
  });

  if (!order) throw new ApiError(404, 'Pedido no encontrado');

  res.json(order);
});

const listOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = {};
  if (status) where.status = status;

  const orders = await Order.findAll({
    where,
    include: orderItemsInclude,
    order: [['createdAt', 'DESC']],
  });

  res.json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, `Estado inválido. Debe ser uno de: ${ORDER_STATUSES.join(', ')}`);
  }

  const order = await Order.findByPk(req.params.id);
  if (!order) throw new ApiError(404, 'Pedido no encontrado');

  await order.update({ status });

  const payload = {
    id: order.id,
    tracking_code: order.tracking_code,
    status: order.status,
    updatedAt: order.updatedAt,
  };

  try {
    const io = getIO();
    io.to('admin').emit('order:status-updated', payload);
    io.to(`order:${order.tracking_code}`).emit('order:status-updated', payload);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('No se pudo emitir order:status-updated', err.message);
  }

  res.json(order);
});

module.exports = {
  ORDER_STATUSES,
  createOrder,
  trackOrder,
  listOrders,
  updateOrderStatus,
};
