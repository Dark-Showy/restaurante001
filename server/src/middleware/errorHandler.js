const ApiError = require('../utils/ApiError');

/**
 * Middleware central de manejo de errores. Debe ser el último
 * `app.use()` registrado en app.js.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err instanceof ApiError ? err.statusCode : err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';
  let details = err.details || null;

  // Errores conocidos de Sequelize
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    details = err.errors ? err.errors.map((e) => ({ msg: e.message, path: e.path })) : null;
    message = 'Datos inválidos';
  }

  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
    if (process.env.NODE_ENV === 'production') {
      message = 'Error interno del servidor';
      details = null;
    }
  }

  res.status(statusCode).json({
    error: {
      message,
      details,
    },
  });
}

module.exports = errorHandler;
