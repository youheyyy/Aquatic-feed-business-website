// services/productRecommendationService.js
const Product = require('../models/Product');

class ProductRecommendationService {
    // Tìm kiếm sản phẩm theo từ khóa
    async searchProducts(keywords, limit = 10) {
        try {
            if (!keywords || keywords.length === 0) {
                const result = await Product.getAll(1, limit);
                return result.data; // Trả về array data thay vì toàn bộ object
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
            const result = await Product.getByCategory(categoryId, 1, limit);
            return result.data;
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
                const result = await Product.getAll(1, limit);
                products = result.data; // Lấy array data từ object result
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
            const result = await Product.getByCategory(product.categoryid, 1, limit + 1);
            const relatedProducts = result.data;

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
        if (!Array.isArray(products)) {
            console.warn('formatProductsForChat received non-array:', products);
            return [];
        }

        return products.map(product => ({
            product_id: product.product_id || product.productid,
            name: product.name,
            price: product.price,
            image: product.image || product.imageurl,
            category_name: product.category_name || product.categoryname,
            description: product.description,
            stock: product.stock
        }));
    }
}

module.exports = new ProductRecommendationService();
