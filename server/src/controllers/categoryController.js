const { Category } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const listCategories = asyncHandler(async (req, res) => {
  const showAll = req.query.all === 'true';
  const where = showAll ? {} : { active: true };

  const categories = await Category.findAll({
    where,
    order: [['name', 'ASC']],
  });

  res.json(categories);
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new ApiError(404, 'Categoría no encontrada');
  res.json(category);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image_url, active } = req.body;
  const category = await Category.create({
    name,
    description: description || null,
    image_url: image_url || null,
    active: active === undefined ? true : active,
  });
  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new ApiError(404, 'Categoría no encontrada');

  const { name, description, image_url, active } = req.body;
  await category.update({
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(image_url !== undefined && { image_url }),
    ...(active !== undefined && { active }),
  });

  res.json(category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new ApiError(404, 'Categoría no encontrada');
  await category.destroy();
  res.status(204).send();
});

module.exports = {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
