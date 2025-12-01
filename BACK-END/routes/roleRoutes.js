// routes/roleRoutes.js
const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
// const authMiddleware = require('../middleware/authMiddleware'); // Nếu cần xác thực

/**
 * @route   GET /api/roles
 * @desc    Lấy tất cả roles
 * @access  Public/Private (tùy yêu cầu)
 */
router.get('/', roleController.getAllRoles);

/**
 * @route   GET /api/roles/:id
 * @desc    Lấy role theo ID
 * @access  Public/Private
 */
router.get('/:id', roleController.getRoleById);

/**
 * @route   POST /api/roles
 * @desc    Tạo role mới
 * @access  Private (Admin only)
 */
router.post('/', roleController.createRole);

/**
 * @route   PUT /api/roles/:id
 * @desc    Cập nhật role
 * @access  Private (Admin only)
 */
router.put('/:id', roleController.updateRole);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Xóa role
 * @access  Private (Admin only)
 */
router.delete('/:id', roleController.deleteRole);

/**
 * @route   GET /api/roles/:id/users
 * @desc    Lấy danh sách users theo role
 * @access  Private (Admin only)
 */
router.get('/:id/users', roleController.getUsersByRole);

module.exports = router;