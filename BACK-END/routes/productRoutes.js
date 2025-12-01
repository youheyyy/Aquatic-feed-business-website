// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
// const authMiddleware = require('../middlewares/authMiddleware');

// Public routes (hoặc có thể thêm authMiddleware nếu cần bảo vệ)

// GET /api/products - Lấy tất cả sản phẩm (có phân trang và tìm kiếm)
router.get('/', productController.getAllProducts);

// GET /api/products/statistics - Thống kê sản phẩm
router.get('/statistics', productController.getStatistics);

// GET /api/products/expiring-soon - Lấy sản phẩm sắp hết hạn
router.get('/expiring-soon', productController.getExpiringSoon);

// GET /api/products/low-stock - Lấy sản phẩm sắp hết hàng
router.get('/low-stock', productController.getLowStock);

// GET /api/products/category/:categoryId - Lấy sản phẩm theo danh mục
router.get('/category/:categoryId', productController.getProductsByCategory);

// GET /api/products/supplier/:supplierId - Lấy sản phẩm theo nhà cung cấp
router.get('/supplier/:supplierId', productController.getProductsBySupplier);

// GET /api/products/:id - Lấy sản phẩm theo ID
router.get('/:id', productController.getProductById);

// Protected routes (cần authentication)
// Uncomment khi đã có authMiddleware

// POST /api/products - Tạo sản phẩm mới
router.post('/', /* authMiddleware, */ productController.createProduct);

// PUT /api/products/:id - Cập nhật sản phẩm
router.put('/:id', /* authMiddleware, */ productController.updateProduct);

// DELETE /api/products/:id - Xóa sản phẩm
router.delete('/:id', /* authMiddleware, */ productController.deleteProduct);

module.exports = router;