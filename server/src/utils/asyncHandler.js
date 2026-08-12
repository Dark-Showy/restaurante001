/**
 * Envuelve un controlador async para propagar errores al middleware
 * central de manejo de errores, sin necesidad de try/catch repetido.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
