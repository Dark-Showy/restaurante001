const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { createOrder, trackOrder, listOrders, updateOrderStatus } = require('../controllers/orderController');

const router = Router();

// Pública: crear pedido
router.post(
  '/',
  [
    body('customer_name').trim().notEmpty().withMessage('El nombre del cliente es requerido'),
    body('customer_phone').trim().notEmpty().withMessage('El teléfono del cliente es requerido'),
    body('customer_address').optional({ nullable: true }).isString(),
    body('order_type').optional().isIn(['pickup', 'delivery']).withMessage('order_type inválido'),
    body('notes').optional({ nullable: true }).isString(),
    body('items').isArray({ min: 1 }).withMessage('Debe incluir al menos un producto'),
    body('items.*.product_id').isInt().withMessage('product_id inválido'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('quantity debe ser mayor a 0'),
  ],
  validate,
  createOrder
);

// Pública: seguimiento de pedido
router.get('/track/:trackingCode', trackOrder);

// Protegidas
router.get('/', authenticate, listOrders);

router.patch(
  '/:id/status',
  authenticate,
  [body('status').notEmpty().withMessage('status es requerido')],
  validate,
  updateOrderStatus
);

module.exports = router;
