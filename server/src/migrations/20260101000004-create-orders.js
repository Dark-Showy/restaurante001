'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('orders', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      tracking_code: {
        type: Sequelize.STRING(16),
        allowNull: false,
        unique: true,
      },
      customer_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      customer_phone: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      customer_address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      order_type: {
        type: Sequelize.ENUM('pickup', 'delivery'),
        allowNull: false,
        defaultValue: 'pickup',
      },
      status: {
        type: Sequelize.ENUM(
          'pending',
          'confirmed',
          'preparing',
          'ready',
          'completed',
          'cancelled'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },
      total: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex('orders', ['customer_phone']);
    await queryInterface.addIndex('orders', ['status']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('orders');
  },
};
