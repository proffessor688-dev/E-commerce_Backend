const { body } = require("express-validator");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

const createOrderValidators = [
  body("shippingAddress.line1").trim().notEmpty().withMessage("line1 is required"),
  body("shippingAddress.city").trim().notEmpty().withMessage("city is required"),
  body("shippingAddress.state").trim().notEmpty().withMessage("state is required"),
  body("shippingAddress.postalCode").trim().notEmpty().withMessage("postalCode is required"),
  body("shippingAddress.country").trim().notEmpty().withMessage("country is required"),
  body("paymentMethod").optional().isIn(["cod", "card"]).withMessage("paymentMethod must be cod or card")
];

const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  if (!cart || cart.items.length === 0) throw new ApiError("Cart is empty", 400);

  let subtotal = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product._id);
    if (!product || !product.isActive) {
      throw new ApiError(`Product not available: ${item.product.name}`, 400);
    }

    if (product.stock < item.quantity) {
      throw new ApiError(`Insufficient stock for product: ${product.name}`, 400);
    }

    product.stock -= item.quantity;
    await product.save();

    subtotal += product.price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      quantity: item.quantity,
      unitPrice: product.price
    });
  }

  const taxRate = Number(process.env.TAX_RATE || 0.1);
  const shippingFee = Number(process.env.SHIPPING_FEE || 50);
  const tax = Number((subtotal * taxRate).toFixed(2));
  const total = Number((subtotal + tax + shippingFee).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: req.body.shippingAddress,
    subtotal,
    tax,
    shippingFee,
    total,
    paymentMethod: req.body.paymentMethod || "cod"
  });

  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, data: order });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) throw new ApiError("Order not found", 404);

  if (req.user.role !== "admin" && order.user._id.toString() !== req.user._id.toString()) {
    throw new ApiError("Forbidden", 403);
  }

  res.status(200).json({ success: true, data: order });
});

const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError("Order not found", 404);

  if (status) order.status = status;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();

  res.status(200).json({ success: true, data: order });
});

module.exports = {
  createOrderValidators,
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
};
