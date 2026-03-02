const express = require("express");
const {
  productValidators,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", protect, authorize("admin"), productValidators, validateRequest, createProduct);
router.put("/:id", protect, authorize("admin"), productValidators, validateRequest, updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
