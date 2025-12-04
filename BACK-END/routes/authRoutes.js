// src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * @route   POST /api/auth/register
 * @desc    Đăng ký tài khoản mới
 * @access  Public
 */
router.post('/register', AuthController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Đăng nhập
 * @access  Public
 */
router.post('/login', AuthController.login);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Làm mới access token
 * @access  Public
 */
router.post('/refresh-token', AuthController.refreshToken);

/**
 * @route   GET /api/auth/me
 * @desc    Lấy thông tin user hiện tại
 * @access  Private
 */
router.get('/me', verifyToken, AuthController.getMe);

/**
 * @route   POST /api/auth/logout
 * @desc    Đăng xuất
 * @access  Private
 */
router.post('/logout', verifyToken, AuthController.logout);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset - Generate and send OTP
 * @access  Public
 */
router.post('/forgot-password', AuthController.requestPasswordReset);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP code
 * @access  Public
 */
router.post('/verify-otp', AuthController.verifyOTP);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with verified OTP
 * @access  Public
 */
router.post('/reset-password', AuthController.resetPassword);

module.exports = router;