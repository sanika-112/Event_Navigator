const Category = require('../models/Category');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Get all active categories
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    return sendSuccess(res, 'Categories retrieved successfully', categories);
  } catch (error) {
    next(error);
  }
};

// Get category by slug
const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) {
      return sendError(res, 'Category not found', 404);
    }
    return sendSuccess(res, 'Category details', category);
  } catch (error) {
    next(error);
  }
};

// Create category (Admin only)
const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, color } = req.body;

    if (!name) {
      return sendError(res, 'Category name is required', 400);
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existing = await Category.findOne({ slug });
    if (existing) {
      return sendError(res, 'A category with this name or slug already exists', 409);
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description || '',
      icon: icon || 'Layers',
      color: color || '#35D6C2',
    });

    return sendSuccess(res, 'Category created successfully', category, 201);
  } catch (error) {
    next(error);
  }
};

// Update category (Admin only)
const updateCategory = async (req, res, next) => {
  try {
    const { name, description, icon, color, isActive } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return sendError(res, 'Category not found', 404);
    }

    if (name) {
      const newSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const duplicate = await Category.findOne({ slug: newSlug, _id: { $ne: category._id } });
      if (duplicate) {
        return sendError(res, 'Another category with this name or slug already exists', 409);
      }
      category.name = name.trim();
      category.slug = newSlug;
    }
    if (description !== undefined) category.description = description;
    if (icon !== undefined) category.icon = icon;
    if (color !== undefined) category.color = color;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    return sendSuccess(res, 'Category updated successfully', category);
  } catch (error) {
    next(error);
  }
};

// Delete category (Admin only)
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, 'Category not found', 404);
    }

    category.isActive = false;
    await category.save();

    return sendSuccess(res, 'Category deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
