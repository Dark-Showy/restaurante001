/**
 * Módulo compartido para acceder a la instancia de Socket.IO desde
 * cualquier controlador sin crear un import circular con server.js.
 */
let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.IO no ha sido inicializado todavía');
  }
  return ioInstance;
}

module.exports = { setIO, getIO };
