// routes/categoryRoutes.js
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
// const { authenticate, authorize } = require('../middleware/authMiddleware'); // Uncomment khi có middleware

// Routes công khai (không cần authentication)
// GET /api/categories - Lấy tất cả danh mục
router.get('/', categoryController.getAllCategories);

// GET /api/categories/search?q=keyword - Tìm kiếm danh mục
router.get('/search', categoryController.searchCategories);

// GET /api/categories/:id - Lấy danh mục theo ID
router.get('/:id', categoryController.getCategoryById);

// Routes yêu cầu authentication (uncomment khi có middleware)
// POST /api/categories - Tạo danh mục mới (chỉ admin)
router.post('/', 
  // authenticate, 
  // authorize(['admin']), 
  categoryController.createCategory
);

// PUT /api/categories/:id - Cập nhật danh mục (chỉ admin)
router.put('/:id', 
  // authenticate, 
  // authorize(['admin']), 
  categoryController.updateCategory
);

// DELETE /api/categories/:id - Xóa danh mục (chỉ admin)
router.delete('/:id', 
  // authenticate, 
  // authorize(['admin']), 
  categoryController.deleteCategory
);

module.exports = router;