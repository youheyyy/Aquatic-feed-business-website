// routes/employeeRoutes.js
const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

// Routes cho Employee

// GET - Lấy tất cả nhân viên
// GET /api/employees
router.get('/', employeeController.getAllEmployees);

// GET - Tìm kiếm nhân viên
// GET /api/employees/search?keyword=abc
router.get('/search', employeeController.searchEmployees);

// GET - Lấy nhân viên theo vị trí
// GET /api/employees/position/:position
router.get('/position/:position', employeeController.getEmployeesByPosition);

// GET - Lấy nhân viên theo UserID
// GET /api/employees/user/:userid
router.get('/user/:userid', employeeController.getEmployeeByUserId);

// GET - Lấy nhân viên theo ID
// GET /api/employees/:id
router.get('/:id', employeeController.getEmployeeById);

// POST - Tạo nhân viên mới
// POST /api/employees
router.post('/', employeeController.createEmployee);

// PUT - Cập nhật thông tin nhân viên
// PUT /api/employees/:id
router.put('/:id', employeeController.updateEmployee);

// DELETE - Xóa nhân viên
// DELETE /api/employees/:id
router.delete('/:id', employeeController.deleteEmployee);

module.exports = router;