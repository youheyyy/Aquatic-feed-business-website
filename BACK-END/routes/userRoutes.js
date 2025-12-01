// src/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { verifyToken, verifyAdmin, verifyOwnerOrAdmin } = require('../middlewares/authMiddleware');

// ========== USER MANAGEMENT ROUTES ==========

/**
 * @route   GET /api/users
 * @desc    Lấy danh sách tất cả users
 * @access  Private (Admin only)
 */
router.get('/', verifyToken, verifyAdmin, UserController.getAllUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Lấy thông tin user theo ID
 * @access  Private (Owner or Admin)
 */
router.get('/:id', verifyToken, verifyOwnerOrAdmin, UserController.getUserById);

/**
 * @route   POST /api/users
 * @desc    Tạo user mới (chỉ Admin)
 * @access  Private (Admin only)
 */
router.post('/', verifyToken, verifyAdmin, UserController.createUser);

/**
 * @route   PUT /api/users/:id
 * @desc    Cập nhật thông tin user
 * @access  Private (Owner or Admin)
 */
router.put('/:id', verifyToken, verifyOwnerOrAdmin, UserController.updateUser);

/**
 * @route   PUT /api/users/:id/change-password
 * @desc    Đổi mật khẩu
 * @access  Private (Owner or Admin)
 */
router.put('/:id/change-password', verifyToken, verifyOwnerOrAdmin, UserController.changePassword);

/**
 * @route   DELETE /api/users/:id
 * @desc    Xóa user
 * @access  Private (Admin only)
 */
router.delete('/:id', verifyToken, verifyAdmin, UserController.deleteUser);

// ========== ROLE & PERMISSION MANAGEMENT ROUTES ==========

/**
 * @route   GET /api/users/roles/all
 * @desc    Lấy danh sách tất cả roles
 * @access  Private (Admin only)
 */
router.get('/roles/all', verifyToken, verifyAdmin, UserController.getAllRoles);

/**
 * @route   GET /api/users/role/:roleId
 * @desc    Lấy danh sách users theo role
 * @access  Private (Admin only)
 */
router.get('/role/:roleId', verifyToken, verifyAdmin, UserController.getUsersByRole);

/**
 * @route   PUT /api/users/:id/assign-role
 * @desc    Cấp quyền cho user
 * @access  Private (Admin only)
 */
router.put('/:id/assign-role', verifyToken, verifyAdmin, UserController.assignRole);

/**
 * @route   POST /api/users/bulk-assign-role
 * @desc    Cập nhật quyền cho nhiều users cùng lúc
 * @access  Private (Admin only)
 */
router.post('/bulk-assign-role', verifyToken, verifyAdmin, UserController.bulkAssignRole);

/**
 * @route   GET /api/users/:id/permissions
 * @desc    Lấy danh sách permissions của user
 * @access  Private (Owner or Admin)
 */
router.get('/:id/permissions', verifyToken, verifyOwnerOrAdmin, UserController.getUserPermissions);

/**
 * @route   GET /api/users/:id/check-permission
 * @desc    Kiểm tra user có quyền cụ thể không
 * @query   permission (string) - Tên permission cần kiểm tra
 * @access  Private (Owner or Admin)
 * @example /api/users/1/check-permission?permission=create_product
 */
router.get('/:id/check-permission', verifyToken, verifyOwnerOrAdmin, UserController.checkUserPermission);

module.exports = router;