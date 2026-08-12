'use strict';

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();

    const categories = [
      { id: 1, name: 'Entradas', description: 'Para abrir el apetito', image_url: null, active: true },
      { id: 2, name: 'Platos Fuertes', description: 'Nuestras especialidades principales', image_url: null, active: true },
      { id: 3, name: 'Postres', description: 'El toque dulce final', image_url: null, active: true },
      { id: 4, name: 'Bebidas', description: 'Refrescos, jugos y más', image_url: null, active: true },
    ].map((c) => ({ ...c, created_at: now, updated_at: now }));

    await queryInterface.bulkInsert('categories', categories);

    const products = [
      {
        id: 1,
        category_id: 1,
        name: 'Nachos con Queso',
        description: 'Totopos crujientes bañados en queso fundido y jalapeños',
        price: 26000,
        image_url: null,
        available: true,
      },
      {
        id: 2,
        category_id: 1,
        name: 'Alitas BBQ (8 unidades)',
        description: 'Alitas de pollo bañadas en salsa BBQ casera',
        price: 32000,
        image_url: null,
        available: true,
      },
      {
        id: 3,
        category_id: 1,
        name: 'Sopa del Día',
        description: 'Consulta con tu mesero la sopa preparada hoy',
        price: 18000,
        image_url: null,
        available: true,
      },
      {
        id: 4,
        category_id: 2,
        name: 'Hamburguesa Clásica',
        description: 'Carne de res, queso cheddar, lechuga, tomate y papas fritas',
        price: 38000,
        image_url: null,
        available: true,
      },
      {
        id: 5,
        category_id: 2,
        name: 'Pechuga a la Plancha',
        description: 'Pechuga de pollo a la plancha con guarnición del día',
        price: 40000,
        image_url: null,
        available: true,
      },
      {
        id: 6,
        category_id: 2,
        name: 'Pasta Alfredo',
        description: 'Fettuccine en salsa alfredo con champiñones',
        price: 36000,
        image_url: null,
        available: true,
      },
      {
        id: 7,
        category_id: 2,
        name: 'Pizza Margarita Personal',
        description: 'Salsa de tomate, mozzarella y albahaca fresca',
        price: 34000,
        image_url: null,
        available: true,
      },
      {
        id: 8,
        category_id: 3,
        name: 'Volcán de Chocolate',
        description: 'Bizcocho de chocolate con centro líquido y helado de vainilla',
        price: 20000,
        image_url: null,
        available: true,
      },
      {
        id: 9,
        category_id: 3,
        name: 'Cheesecake de Fresa',
        description: 'Tarta de queso con salsa de fresas naturales',
        price: 19000,
        image_url: null,
        available: true,
      },
      {
        id: 10,
        category_id: 4,
        name: 'Limonada Natural',
        description: 'Limonada fresca de la casa, endulzada al gusto',
        price: 8000,
        image_url: null,
        available: true,
      },
    ].map((p) => ({ ...p, created_at: now, updated_at: now }));

    await queryInterface.bulkInsert('products', products);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('products', null);
    await queryInterface.bulkDelete('categories', null);
  },
};
