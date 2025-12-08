// routes/chatbotRoutes.js
const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

// POST /api/chatbot/message - Gửi tin nhắn và nhận phản hồi từ AI
router.post('/message', chatbotController.handleMessage);

// GET /api/chatbot/products/search - Tìm kiếm sản phẩm theo từ khóa
router.get('/products/search', chatbotController.searchProducts);

// POST /api/chatbot/recommendations - Lấy gợi ý sản phẩm
router.post('/recommendations', chatbotController.getRecommendations);

module.exports = router;
