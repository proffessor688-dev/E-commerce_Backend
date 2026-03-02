const express = require("express");
const {
  cartItemValidators,
  getMyCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.get("/", getMyCart);
router.post("/items", cartItemValidators, validateRequest, addToCart);
router.put("/items", cartItemValidators, validateRequest, updateCartItem);
router.delete("/items/:productId", removeCartItem);
router.delete("/", clearCart);

module.exports = router;
