const { body } = require("express-validator");
const asyncHandler = require("../utils/asyncHandler");
const Category = require("../models/Category");
const ApiError = require("../utils/apiError");

const categoryValidators = [
  body("name").trim().notEmpty().withMessage("Category name is required"),
  body("description").optional().isString()
];

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.status(200).json({ success: true, count: categories.length, data: categories });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!category) throw new ApiError("Category not found", 404);

  res.status(200).json({ success: true, data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError("Category not found", 404);

  res.status(200).json({ success: true, message: "Category deleted" });
});

module.exports = {
  categoryValidators,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
};
