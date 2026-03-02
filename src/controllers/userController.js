const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");
const ApiError = require("../utils/apiError");

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: users.length, data: users });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!["customer", "admin"].includes(role)) {
    throw new ApiError("Role must be customer or admin", 400);
  }

  const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
  if (!user) throw new ApiError("User not found", 404);

  res.status(200).json({ success: true, data: user });
});

module.exports = {
  getAllUsers,
  updateUserRole
};
