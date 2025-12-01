// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');

// Lấy tất cả đơn hàng
// GET /api/orders?limit=100&offset=0&status=Pending
router.get('/', OrderController.getAllOrders);

// Tìm kiếm đơn hàng
// GET /api/orders/search?q=keyword&status=Pending
router.get('/search', OrderController.searchOrders);

// Thống kê đơn hàng theo trạng thái
// GET /api/orders/stats
router.get('/stats', OrderController.getOrderStats);

// Thống kê doanh thu theo tháng
// GET /api/orders/revenue?year=2024
router.get('/revenue', OrderController.getRevenueByMonth);

// Lấy đơn hàng theo ID
// GET /api/orders/:id
router.get('/:id', OrderController.getOrderById);

// Lấy đơn hàng theo khách hàng
// GET /api/orders/customer/:customerId
router.get('/customer/:customerId', OrderController.getOrdersByCustomer);

// Tạo đơn hàng mới
// POST /api/orders
router.post('/', OrderController.createOrder);

// Cập nhật đơn hàng
// PUT /api/orders/:id
router.put('/:id', OrderController.updateOrder);

// Cập nhật trạng thái đơn hàng
// PATCH /api/orders/:id/status
router.patch('/:id/status', OrderController.updateOrderStatus);

// Xóa đơn hàng
// DELETE /api/orders/:id
router.delete('/:id', OrderController.deleteOrder);

module.exports = router;