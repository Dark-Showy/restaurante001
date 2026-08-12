const { Op } = require('sequelize');
const { Order, OrderItem, Product, sequelize } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toISODate(date) {
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}

const getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const todayStart = startOfDay(now);

  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6); // últimos 7 días (incluye hoy)

  const monthStart = new Date(todayStart);
  monthStart.setDate(monthStart.getDate() - 29); // últimos 30 días (incluye hoy)

  const fourteenDaysStart = new Date(todayStart);
  fourteenDaysStart.setDate(fourteenDaysStart.getDate() - 13); // últimos 14 días (incluye hoy)

  const notCancelled = { status: { [Op.ne]: 'cancelled' } };

  const [ordersToday, revenueToday, revenueWeek, revenueMonth, topProductRows, statusRows, dailyRows] =
    await Promise.all([
      Order.count({ where: { createdAt: { [Op.gte]: todayStart } } }),
      Order.sum('total', { where: { ...notCancelled, createdAt: { [Op.gte]: todayStart } } }),
      Order.sum('total', { where: { ...notCancelled, createdAt: { [Op.gte]: weekStart } } }),
      Order.sum('total', { where: { ...notCancelled, createdAt: { [Op.gte]: monthStart } } }),
      OrderItem.findAll({
        attributes: [
          'product_id',
          [sequelize.fn('SUM', sequelize.col('OrderItem.quantity')), 'total_quantity'],
        ],
        include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }],
        group: ['product_id', 'product.id', 'product.name'],
        order: [[sequelize.literal('total_quantity'), 'DESC']],
        limit: 1,
      }),
      Order.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['status'],
        raw: true,
      }),
      Order.findAll({
        attributes: [
          [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
          [sequelize.fn('SUM', sequelize.col('total')), 'total'],
        ],
        where: { ...notCancelled, createdAt: { [Op.gte]: fourteenDaysStart } },
        group: [sequelize.fn('DATE', sequelize.col('created_at'))],
        order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
        raw: true,
      }),
    ]);

  const topProduct = topProductRows[0]
    ? {
        product_id: topProductRows[0].product_id,
        name: topProductRows[0].product ? topProductRows[0].product.name : null,
        total_quantity: Number(topProductRows[0].get('total_quantity')),
      }
    : null;

  const ordersByStatus = ORDER_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});
  statusRows.forEach((row) => {
    ordersByStatus[row.status] = Number(row.count);
  });

  const salesMap = new Map(dailyRows.map((row) => [toISODate(row.date), Number(row.total)]));
  const dailySales = [];
  for (let i = 0; i < 14; i += 1) {
    const day = new Date(fourteenDaysStart);
    day.setDate(day.getDate() + i);
    const key = toISODate(day);
    dailySales.push({ date: key, total: salesMap.get(key) || 0 });
  }

  res.json({
    ordersToday,
    revenueToday: Number(revenueToday || 0),
    revenueWeek: Number(revenueWeek || 0),
    revenueMonth: Number(revenueMonth || 0),
    topProduct: topProduct ? { name: topProduct.name, quantity: topProduct.total_quantity } : null,
    ordersByStatus,
    salesLast14Days: dailySales,
  });
});

module.exports = { getStats };
