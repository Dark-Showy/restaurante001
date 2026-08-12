const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Ejecuta después de las reglas de express-validator; si hay errores
 * responde 400 con el detalle de campos inválidos.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, 'Datos inválidos', errors.array()));
  }
  return next();
}

module.exports = validate;
