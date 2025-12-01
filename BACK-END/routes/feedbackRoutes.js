const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');

// Routes cho feedback

// GET /api/feedbacks - Lấy tất cả feedback
router.get('/', feedbackController.getAllFeedbacks);

// GET /api/feedbacks/customer/:customerId - Lấy feedback theo customer
// IMPORTANT: Specific routes must come BEFORE generic /:id route
router.get('/customer/:customerId', feedbackController.getFeedbacksByCustomer);

// GET /api/feedbacks/product/:productId/stats - Lấy thống kê rating của product
router.get('/product/:productId/stats', feedbackController.getProductRatingStats);

// GET /api/feedbacks/product/:productId - Lấy feedback theo product
router.get('/product/:productId', feedbackController.getFeedbacksByProduct);

// GET /api/feedbacks/:id - Lấy feedback theo ID
// IMPORTANT: This generic route must come AFTER specific routes
router.get('/:id', feedbackController.getFeedbackById);

// POST /api/feedbacks - Tạo feedback mới
router.post('/', feedbackController.createFeedback);

// PUT /api/feedbacks/:id - Cập nhật feedback
router.put('/:id', feedbackController.updateFeedback);

// DELETE /api/feedbacks/:id - Xóa feedback
router.delete('/:id', feedbackController.deleteFeedback);

module.exports = router;