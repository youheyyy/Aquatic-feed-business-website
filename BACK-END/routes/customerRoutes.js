// routes/customerRoutes.js
const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

// Routes cơ bản
router.get('/', customerController.getAllCustomers);              // Lấy tất cả khách hàng
router.get('/search', customerController.searchCustomers);        // Tìm kiếm khách hàng
router.get('/:id', customerController.getCustomerById);           // Lấy khách hàng theo ID
router.post('/', customerController.createCustomer);              // Tạo khách hàng mới
router.put('/:id', customerController.updateCustomer);            // Cập nhật khách hàng
router.delete('/:id', customerController.deleteCustomer);         // Xóa khách hàng

// Routes mở rộng
router.get('/user/:userId', customerController.getCustomerByUserId);      // Lấy khách hàng theo UserID
router.get('/:id/orders', customerController.getCustomerOrders);          // Lấy đơn hàng của khách hàng
router.get('/:id/statistics', customerController.getCustomerStatistics);  // Thống kê khách hàng

module.exports = router;