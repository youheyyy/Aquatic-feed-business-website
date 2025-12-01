// routes/imageRoutes.js
const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const multer = require('multer');
// const authMiddleware = require('../middlewares/authMiddleware'); // Bỏ comment nếu cần xác thực

// Cấu hình Multer để lưu trữ file
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Thư mục lưu trữ ảnh
    },
    filename: function (req, file, cb) {
        // Đặt tên file duy nhất bằng cách thêm timestamp vào tên gốc
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Routes cho images

// GET /api/images - Lấy tất cả images
router.get('/', imageController.getAllImages);

// GET /api/images/:id - Lấy image theo ID
router.get('/:id', imageController.getImageById);

// GET /api/images/product/:productId - Lấy tất cả images của một product
router.get('/product/:productId', imageController.getImagesByProductId);

// GET /api/images/product/:productId/main - Lấy ảnh chính của product
router.get('/product/:productId/main', imageController.getMainImage);

// POST /api/images - Tạo image mới
router.post('/', imageController.createImage);

// POST /api/images/upload - Upload nhiều ảnh (chấp nhận bất kỳ tên field nào)
router.post('/upload', upload.any(), imageController.uploadImages);

// POST /api/images/uploads - Alias cho /upload (để tương thích với frontend)
router.post('/uploads', upload.any(), imageController.uploadImages);

// PUT /api/images/:id - Cập nhật image
router.put('/:id', imageController.updateImage);

// PUT /api/images/:id/set-main - Đặt ảnh chính cho product
router.put('/:id/set-main', imageController.setMainImage);

// DELETE /api/images/:id - Xóa image
router.delete('/:id', imageController.deleteImage);

// DELETE /api/images/product/:productId - Xóa tất cả images của product
router.delete('/product/:productId', imageController.deleteImagesByProductId);

module.exports = router;