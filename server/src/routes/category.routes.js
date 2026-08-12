const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const router = Router();

// Públicas
router.get('/', listCategories);
router.get('/:id', getCategory);

// Protegidas (escritura)
router.post(
  '/',
  authenticate,
  [body('name').trim().notEmpty().withMessage('El nombre es requerido')],
  validate,
  createCategory
);

router.put('/:id', authenticate, updateCategory);
router.patch('/:id', authenticate, updateCategory);
router.delete('/:id', authenticate, deleteCategory);

module.exports = router;
