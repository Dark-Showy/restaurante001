const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = Router();

// Públicas
router.get('/', listProducts);
router.get('/:id', getProduct);

// Protegidas (escritura)
router.post(
  '/',
  authenticate,
  [
    body('category_id').isInt().withMessage('category_id es requerido'),
    body('name').trim().notEmpty().withMessage('El nombre es requerido'),
    body('price').isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
  ],
  validate,
  createProduct
);

router.put('/:id', authenticate, updateProduct);
router.patch('/:id', authenticate, updateProduct);
router.delete('/:id', authenticate, deleteProduct);

module.exports = router;
