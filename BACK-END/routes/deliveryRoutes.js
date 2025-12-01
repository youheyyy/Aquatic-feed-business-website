// routes/deliveryRoutes.js
const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
// const authMiddleware = require('../middlewares/authMiddleware'); // Bỏ comment nếu cần xác thực

// Routes cho Delivery

// GET /api/deliveries - Lấy tất cả deliveries
router.get('/', deliveryController.getAllDeliveries);

// GET /api/deliveries/stats - Thống kê deliveries theo trạng thái
router.get('/stats', deliveryController.getDeliveryStatsByStatus);

// GET /api/deliveries/date-range - Lấy deliveries theo khoảng thời gian
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/date-range', deliveryController.getDeliveriesByDateRange);

// GET /api/deliveries/order/:orderId - Lấy deliveries theo OrderID
router.get('/order/:orderId', deliveryController.getDeliveriesByOrderId);

// GET /api/deliveries/employee/:employeeId - Lấy deliveries theo EmployeeID
router.get('/employee/:employeeId', deliveryController.getDeliveriesByEmployeeId);

// GET /api/deliveries/status/:status - Lấy deliveries theo trạng thái
router.get('/status/:status', deliveryController.getDeliveriesByStatus);

// GET /api/deliveries/:id - Lấy delivery theo ID
router.get('/:id', deliveryController.getDeliveryById);

// POST /api/deliveries - Tạo delivery mới
router.post('/', deliveryController.createDelivery);

// PUT /api/deliveries/:id - Cập nhật delivery
router.put('/:id', deliveryController.updateDelivery);

// PATCH /api/deliveries/:id/status - Cập nhật trạng thái delivery
router.patch('/:id/status', deliveryController.updateDeliveryStatus);

// DELETE /api/deliveries/:id - Xóa delivery
router.delete('/:id', deliveryController.deleteDelivery);

module.exports = router;