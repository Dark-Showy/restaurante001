const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * Verifica el header `Authorization: Bearer <token>`, valida el JWT y
 * carga el payload en `req.user`. Responde 401 si falta o es inválido.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'No autorizado: token no provisto'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'No autorizado: token inválido o expirado'));
  }
}

module.exports = authenticate;
