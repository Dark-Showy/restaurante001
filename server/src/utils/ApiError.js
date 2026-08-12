/**
 * Error de aplicación con código de estado HTTP explícito, usado por
 * los controladores para señalar 400/401/403/404 al middleware de errores.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = ApiError;
