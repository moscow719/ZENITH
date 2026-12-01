const Category = require('../models/Category');

const makeSlug = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.status(200).json({ success: true, count: categories.length, categories });
  } catch (error) { next(error); }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description = '', image = '', isActive = true } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      res.status(400);
      throw new Error('Category name is required');
    }
    const normalizedSlug = makeSlug(slug || name);
    if (!normalizedSlug) {
      res.status(400);
      throw new Error('A valid category slug is required');
    }
    const category = await Category.create({ name: name.trim(), slug: normalizedSlug, description, image, isActive });
    res.status(201).json({ success: true, category });
  } catch (error) { next(error); }
};

const updateCategory = async (req, res, next) => {
  try {
    const updates = {};
    const body = req.body || {};
    for (const field of ['name', 'description', 'image', 'isActive']) {
      if (Object.hasOwn(body, field)) updates[field] = body[field];
    }
    if (Object.hasOwn(body, 'slug')) updates.slug = makeSlug(body.slug);
    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('Provide at least one supported category field');
    }
    const category = await Category.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!category) { res.status(404); throw new Error('Category not found'); }
    res.status(200).json({ success: true, category });
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) { res.status(404); throw new Error('Category not found'); }
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
