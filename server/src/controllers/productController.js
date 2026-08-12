const { Product, Category } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const listProducts = asyncHandler(async (req, res) => {
  const { category_id, all } = req.query;
  const where = {};

  if (category_id) where.category_id = category_id;
  if (all !== 'true') where.available = true;

  const products = await Product.findAll({
    where,
    include: [{ model: Category, as: 'category' }],
    order: [['name', 'ASC']],
  });

  res.json(products);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id, {
    include: [{ model: Category, as: 'category' }],
  });
  if (!product) throw new ApiError(404, 'Producto no encontrado');
  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const { category_id, name, description, price, image_url, available } = req.body;

  const category = await Category.findByPk(category_id);
  if (!category) throw new ApiError(400, 'La categoría indicada no existe');

  const product = await Product.create({
    category_id,
    name,
    description: description || null,
    price,
    image_url: image_url || null,
    available: available === undefined ? true : available,
  });

  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new ApiError(404, 'Producto no encontrado');

  const { category_id, name, description, price, image_url, available } = req.body;

  if (category_id !== undefined) {
    const category = await Category.findByPk(category_id);
    if (!category) throw new ApiError(400, 'La categoría indicada no existe');
  }

  await product.update({
    ...(category_id !== undefined && { category_id }),
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(price !== undefined && { price }),
    ...(image_url !== undefined && { image_url }),
    ...(available !== undefined && { available }),
  });

  res.json(product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new ApiError(404, 'Producto no encontrado');
  await product.destroy();
  res.status(204).send();
});

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
