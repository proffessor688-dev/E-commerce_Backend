const express = require("express");
const { registerValidators, loginValidators, register, login, me } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerValidators, validateRequest, register);
router.post("/login", loginValidators, validateRequest, login);
router.get("/me", protect, me);

module.exports = router;
