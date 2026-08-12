const { Order, sequelize } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

/**
 * "Clientes" no es una tabla propia: se agrega desde Order agrupando
 * por customer_phone.
 */
const listCustomers = asyncHandler(async (req, res) => {
  const customers = await Order.findAll({
    attributes: [
      'customer_phone',
      [sequelize.fn('MAX', sequelize.col('customer_name')), 'customer_name'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'order_count'],
      [sequelize.fn('SUM', sequelize.col('total')), 'total_spent'],
      [sequelize.fn('MAX', sequelize.col('created_at')), 'last_order_at'],
    ],
    group: ['customer_phone'],
    order: [[sequelize.fn('MAX', sequelize.col('created_at')), 'DESC']],
    raw: true,
  });

  const formatted = customers.map((c) => ({
    customer_phone: c.customer_phone,
    customer_name: c.customer_name,
    order_count: Number(c.order_count),
    total_spent: Number(c.total_spent),
    last_order_at: c.last_order_at,
  }));

  res.json(formatted);
});

module.exports = { listCustomers };
