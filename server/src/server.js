require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');

const app = require('./app');
const initSockets = require('./sockets');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
  },
});

initSockets(io);
app.locals.io = io;

async function start() {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('Conexión a la base de datos establecida correctamente.');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('No se pudo conectar a la base de datos:', err.message);
  }

  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Servidor escuchando en el puerto ${PORT}`);
  });
}

start();

module.exports = server;
