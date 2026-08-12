'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const passwordHash = await bcrypt.hash('Admin123!', 10);
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        name: 'Administrador',
        email: 'admin@restaurante.com',
        password_hash: passwordHash,
        role: 'admin',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', { email: 'admin@restaurante.com' });
  },
};
