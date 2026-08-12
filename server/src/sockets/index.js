const { setIO } = require('./io');

/**
 * Registra los listeners de Socket.IO y guarda la instancia `io`
 * en el módulo compartido `sockets/io.js` para que los controladores
 * puedan emitir eventos (order:created, order:status-updated, etc).
 */
function initSockets(io) {
  setIO(io);

  io.on('connection', (socket) => {
    socket.on('join-order', (payload) => {
      const trackingCode = payload && payload.trackingCode;
      if (trackingCode) {
        socket.join(`order:${trackingCode}`);
      }
    });

    socket.on('join-admin', () => {
      socket.join('admin');
    });

    socket.on('disconnect', () => {
      // no-op, aquí se podría loguear si hiciera falta
    });
  });

  return io;
}

module.exports = initSockets;
