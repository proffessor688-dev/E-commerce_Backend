const { body } = require("express-validator");
const asyncHandler = require("../utils/asyncHandler");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const ApiError = require("../utils/apiError");

const cartItemValidators = [
  body("productId").isMongoId().withMessage("Valid productId is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1")
];

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product", "name price stock images");
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate("items.product", "name price stock images");
  }
  return cart;
};

const getMyCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.status(200).json({ success: true, data: cart });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError("Product not found", 404);
  if (product.stock < quantity) throw new ApiError("Insufficient stock", 400);

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);

  if (itemIndex > -1) {
    const newQty = cart.items[itemIndex].quantity + quantity;
    if (product.stock < newQty) throw new ApiError("Insufficient stock", 400);

    cart.items[itemIndex].quantity = newQty;
    cart.items[itemIndex].unitPrice = product.price;
  } else {
    cart.items.push({ product: productId, quantity, unitPrice: product.price });
  }

  await cart.save();
  cart = await cart.populate("items.product", "name price stock images");

  res.status(200).json({ success: true, data: cart });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError("Product not found", 404);
  if (product.stock < quantity) throw new ApiError("Insufficient stock", 400);

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError("Cart not found", 404);

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) throw new ApiError("Item not found in cart", 404);

  item.quantity = quantity;
  item.unitPrice = product.price;

  await cart.save();
  await cart.populate("items.product", "name price stock images");

  res.status(200).json({ success: true, data: cart });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError("Cart not found", 404);

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);

  await cart.save();
  await cart.populate("items.product", "name price stock images");

  res.status(200).json({ success: true, data: cart });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError("Cart not found", 404);

  cart.items = [];
  await cart.save();

  res.status(200).json({ success: true, message: "Cart cleared" });
});

module.exports = {
  cartItemValidators,
  getMyCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
