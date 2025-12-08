// controllers/chatbotController.js
const geminiAIService = require('../services/geminiAIService');
const productRecommendationService = require('../services/productRecommendationService');

// Xử lý tin nhắn từ user
exports.handleMessage = async (req, res) => {
    try {
        const { message, conversationHistory = [] } = req.body;

        if (!message || message.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Message is required'
            });
        }

        // Phân tích ý định tìm kiếm sản phẩm
        const intentData = await geminiAIService.analyzeProductIntent(message);

        let aiResponse;
        let recommendedProducts = [];

        // Nếu có ý định tìm sản phẩm, lấy danh sách sản phẩm liên quan
        if (intentData.hasProductIntent) {
            const products = await productRecommendationService.getRecommendations(
                intentData,
                5
            );

            // Tạo phản hồi với context sản phẩm
            const recommendation = await geminiAIService.generateProductRecommendation(
                message,
                products
            );

            aiResponse = recommendation.message;
            recommendedProducts = recommendation.recommendedProducts || [];
        } else {
            // Tạo phản hồi thông thường
            const response = await geminiAIService.generateResponse(
                message,
                conversationHistory
            );
            aiResponse = response.message;
        }

        res.json({
            success: true,
            message: aiResponse,
            products: productRecommendationService.formatProductsForChat(recommendedProducts),
            intentData
        });
    } catch (error) {
        console.error('Error in handleMessage:', error);
        res.status(500).json({
            success: false,
            error: 'Đã xảy ra lỗi khi xử lý tin nhắn. Vui lòng thử lại.',
            message: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.'
        });
    }
};

// Tìm kiếm sản phẩm theo từ khóa
exports.searchProducts = async (req, res) => {
    try {
        const { q: query, limit = 10 } = req.query;

        if (!query || query.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Search query is required'
            });
        }

        const keywords = query.split(' ').filter(k => k.length > 0);
        const products = await productRecommendationService.searchProducts(
            keywords,
            parseInt(limit)
        );

        res.json({
            success: true,
            products: productRecommendationService.formatProductsForChat(products),
            total: products.length
        });
    } catch (error) {
        console.error('Error in searchProducts:', error);
        res.status(500).json({
            success: false,
            error: 'Đã xảy ra lỗi khi tìm kiếm sản phẩm'
        });
    }
};

// Lấy gợi ý sản phẩm
exports.getRecommendations = async (req, res) => {
    try {
        const { message, limit = 5 } = req.body;

        if (!message || message.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Message is required'
            });
        }

        // Phân tích ý định
        const intentData = await geminiAIService.analyzeProductIntent(message);

        // Lấy sản phẩm gợi ý
        const products = await productRecommendationService.getRecommendations(
            intentData,
            parseInt(limit)
        );

        res.json({
            success: true,
            products: productRecommendationService.formatProductsForChat(products),
            intentData
        });
    } catch (error) {
        console.error('Error in getRecommendations:', error);
        res.status(500).json({
            success: false,
            error: 'Đã xảy ra lỗi khi lấy gợi ý sản phẩm'
        });
    }
};
