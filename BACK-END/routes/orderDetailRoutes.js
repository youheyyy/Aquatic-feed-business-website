// routes/orderDetailRoutes.js
const express = require('express');
const router = express.Router();
const OrderDetailController = require('../controllers/orderDetailController');

// Routes cơ bản
router.post('/', OrderDetailController.createOrderDetail);
router.post('/multiple', OrderDetailController.createMultipleOrderDetails);
router.get('/', OrderDetailController.getAllOrderDetails);
router.get('/:id', OrderDetailController.getOrderDetailById);
router.put('/:id', OrderDetailController.updateOrderDetail);
router.delete('/:id', OrderDetailController.deleteOrderDetail);

// Routes đặc biệt
router.get('/order/:orderid', OrderDetailController.getOrderDetailsByOrderId);
router.delete('/order/:orderid', OrderDetailController.deleteOrderDetailsByOrderId);
router.get('/order/:orderid/total', OrderDetailController.calculateOrderTotal);
router.get('/statistics/top-selling', OrderDetailController.getTopSellingProducts);

module.exports = router;