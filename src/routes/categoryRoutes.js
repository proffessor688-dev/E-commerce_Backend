const express = require("express");
const {
  categoryValidators,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", getCategories);
router.post("/", protect, authorize("admin"), categoryValidators, validateRequest, createCategory);
router.put("/:id", protect, authorize("admin"), categoryValidators, validateRequest, updateCategory);
router.delete("/:id", protect, authorize("admin"), deleteCategory);

module.exports = router;
