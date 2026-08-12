const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { login } = require('../controllers/authController');

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('La contraseña es requerida'),
  ],
  validate,
  login
);

module.exports = router;
