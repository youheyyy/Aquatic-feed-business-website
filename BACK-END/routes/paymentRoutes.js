const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// CRUD routes
router.post('/', paymentController.createPayment);
router.get('/', paymentController.getAllPayments);
router.get('/:id', paymentController.getPaymentById);
router.put('/:id', paymentController.updatePayment);
router.delete('/:id', paymentController.deletePayment);

// Query routes
router.get('/order/:orderId', paymentController.getPaymentsByOrderId);
router.get('/method/:method', paymentController.getPaymentsByMethod);

// Statistics routes
router.get('/stats/revenue-by-method', paymentController.getRevenueByMethod);
router.get('/stats/revenue-by-date', paymentController.getRevenueByDate);
router.get('/stats/total-revenue', paymentController.getTotalRevenue);

module.exports = router;