const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

// GET /api/cart/customer/:customerId - Lấy giỏ hàng của customer
router.get('/customer/:customerId', cartController.getCartByCustomerId);

// GET /api/cart/customer/:customerId/total - Lấy tổng giá trị giỏ hàng
router.get('/customer/:customerId/total', cartController.getCartTotal);

// GET /api/cart/:id - Lấy cart item theo ID
router.get('/:id', cartController.getCartItemById);

// POST /api/cart - Thêm sản phẩm vào giỏ hàng
router.post('/', cartController.addToCart);

// PUT /api/cart/:id - Cập nhật cart item
router.put('/:id', cartController.updateCartItem);

// DELETE /api/cart/:id - Xóa sản phẩm khỏi giỏ hàng
router.delete('/:id', cartController.removeFromCart);

// DELETE /api/cart/customer/:customerId - Xóa toàn bộ giỏ hàng
router.delete('/customer/:customerId', cartController.clearCart);

// POST /api/cart/merge - Gộp giỏ hàng từ localStorage vào tài khoản
router.post('/merge', cartController.mergeCarts);

module.exports = router;
