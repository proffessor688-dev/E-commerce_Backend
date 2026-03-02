const express = require("express");
const {
  createOrderValidators,
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.post("/", createOrderValidators, validateRequest, createOrder);
router.get("/my", getMyOrders);
router.get("/:id", getOrderById);
router.get("/", authorize("admin"), getAllOrders);
router.patch("/:id/status", authorize("admin"), updateOrderStatus);

module.exports = router;
