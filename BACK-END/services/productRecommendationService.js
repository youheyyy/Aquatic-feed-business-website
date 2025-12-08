// services/productRecommendationService.js
const Product = require('../models/Product');

class ProductRecommendationService {
    // Tìm kiếm sản phẩm theo từ khóa
    async searchProducts(keywords, limit = 10) {
        try {
            if (!keywords || keywords.length === 0) {
                return await Product.getAll();
            }

            // Tạo search query từ keywords
            const searchQuery = keywords.join(' ');

            // Tìm kiếm trong tên và mô tả sản phẩm
            const products = await Product.search(searchQuery, limit);

            return products;
        } catch (error) {
            console.error('Error searching products:', error);
            throw error;
        }
    }

    // Lọc sản phẩm theo danh mục
    async getProductsByCategory(categoryId, limit = 10) {
        try {
            const products = await Product.getByCategory(categoryId);
            return products.slice(0, limit);
        } catch (error) {
            console.error('Error getting products by category:', error);
            throw error;
        }
    }

    // Lấy sản phẩm gợi ý dựa trên intent analysis
    async getRecommendations(intentData, limit = 5) {
        try {
            let products = [];

            // Nếu có từ khóa, tìm kiếm theo từ khóa
            if (intentData.keywords && intentData.keywords.length > 0) {
                products = await this.searchProducts(intentData.keywords, limit);
            }

            // Nếu không tìm thấy hoặc không có từ khóa, lấy sản phẩm mới nhất
            if (products.length === 0) {
                const allProducts = await Product.getAll();
                products = allProducts.slice(0, limit);
            }

            return products;
        } catch (error) {
            console.error('Error getting recommendations:', error);
            throw error;
        }
    }

    // Lấy sản phẩm liên quan
    async getRelatedProducts(productId, limit = 4) {
        try {
            const product = await Product.getById(productId);
            if (!product) {
                return [];
            }

            // Lấy sản phẩm cùng danh mục
            const relatedProducts = await Product.getByCategory(product.category_id);

            // Loại bỏ sản phẩm hiện tại và giới hạn số lượng
            return relatedProducts
                .filter(p => p.product_id !== productId)
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting related products:', error);
            throw error;
        }
    }

    // Format sản phẩm cho chatbot response
    formatProductsForChat(products) {
        return products.map(product => ({
            product_id: product.product_id,
            name: product.name,
            price: product.price,
            image: product.image,
            category_name: product.category_name,
            description: product.description,
            stock: product.stock
        }));
    }
}

module.exports = new ProductRecommendationService();
