const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Lấy giỏ hàng của customer
exports.getCartByCustomerId = async (req, res) => {
    try {
        const { customerId } = req.params;

        const cartItems = await Cart.getByCustomerId(customerId);
        const cartTotal = await Cart.getTotalByCustomerId(customerId);

        res.status(200).json({
            success: true,
            message: 'Lấy giỏ hàng thành công',
            data: {
                items: cartItems,
                summary: {
                    totalItems: parseInt(cartTotal.total_items) || 0,
                    totalQuantity: parseInt(cartTotal.total_quantity) || 0,
                    totalAmount: parseFloat(cartTotal.total_amount) || 0
                }
            }
        });
    } catch (error) {
        console.error('Error in getCartByCustomerId:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy giỏ hàng',
            error: error.message
        });
    }
};

// Lấy cart item theo ID
exports.getCartItemById = async (req, res) => {
    try {
        const { id } = req.params;

        const cartItem = await Cart.getById(id);

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm trong giỏ hàng'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lấy thông tin sản phẩm trong giỏ hàng thành công',
            data: cartItem
        });
    } catch (error) {
        console.error('Error in getCartItemById:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thông tin sản phẩm trong giỏ hàng',
            error: error.message
        });
    }
};

// Thêm sản phẩm vào giỏ hàng
exports.addToCart = async (req, res) => {
    try {
        console.log('📥 addToCart request body:', req.body);
        const { customerid, productid, quantity, unitprice, imageurl } = req.body;

        // Validate required fields
        if (!customerid || !productid || !quantity) {
            console.log('❌ Missing required fields:', { customerid, productid, quantity });
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc (customerid, productid, quantity)'
            });
        }

        // Validate quantity
        if (quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Số lượng phải lớn hơn 0'
            });
        }

        console.log('🔍 Checking product:', productid);
        // Kiểm tra sản phẩm có tồn tại không
        const product = await Product.getById(productid);
        if (!product) {
            console.log('❌ Product not found:', productid);
            return res.status(404).json({
                success: false,
                message: 'Sản phẩm không tồn tại'
            });
        }

        console.log('✅ Product found:', product.name);

        // Sử dụng giá từ request hoặc lấy từ product
        const finalUnitPrice = unitprice || product.price;

        console.log('🔄 Merging cart item:', { customerid, productid, quantity, finalUnitPrice, imageurl });
        // Merge với cart item hiện có (nếu có)
        const cartItem = await Cart.mergeCartItem(customerid, productid, quantity, finalUnitPrice, imageurl);

        console.log('✅ Cart item merged successfully:', cartItem);

        res.status(201).json({
            success: true,
            message: 'Thêm sản phẩm vào giỏ hàng thành công',
            data: cartItem
        });
    } catch (error) {
        console.error('❌ Error in addToCart:', error);
        console.error('Error stack:', error.stack);

        // Handle foreign key violation
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Customer hoặc Product không tồn tại'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi thêm sản phẩm vào giỏ hàng',
            error: error.message
        });
    }
};

// Cập nhật số lượng sản phẩm trong giỏ hàng
exports.updateCartItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, unitprice } = req.body;

        // Validate quantity if provided
        if (quantity !== undefined && quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Số lượng phải lớn hơn 0'
            });
        }

        // Check if cart item exists
        const existingItem = await Cart.getById(id);
        if (!existingItem) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm trong giỏ hàng'
            });
        }

        const updateData = {};
        if (quantity !== undefined) updateData.quantity = quantity;
        if (unitprice !== undefined) updateData.unitprice = unitprice;

        const updatedItem = await Cart.update(id, updateData);

        res.status(200).json({
            success: true,
            message: 'Cập nhật giỏ hàng thành công',
            data: updatedItem
        });
    } catch (error) {
        console.error('Error in updateCartItem:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật giỏ hàng',
            error: error.message
        });
    }
};

// Xóa sản phẩm khỏi giỏ hàng
exports.removeFromCart = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if cart item exists
        const existingItem = await Cart.getById(id);
        if (!existingItem) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm trong giỏ hàng'
            });
        }

        await Cart.delete(id);

        res.status(200).json({
            success: true,
            message: 'Xóa sản phẩm khỏi giỏ hàng thành công'
        });
    } catch (error) {
        console.error('Error in removeFromCart:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa sản phẩm khỏi giỏ hàng',
            error: error.message
        });
    }
};

// Xóa toàn bộ giỏ hàng của customer
exports.clearCart = async (req, res) => {
    try {
        const { customerId } = req.params;

        const deletedItems = await Cart.clearByCustomerId(customerId);

        res.status(200).json({
            success: true,
            message: 'Xóa toàn bộ giỏ hàng thành công',
            data: {
                deletedCount: deletedItems.length
            }
        });
    } catch (error) {
        console.error('Error in clearCart:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa giỏ hàng',
            error: error.message
        });
    }
};

// Lấy tổng giá trị giỏ hàng
exports.getCartTotal = async (req, res) => {
    try {
        const { customerId } = req.params;

        const cartTotal = await Cart.getTotalByCustomerId(customerId);

        res.status(200).json({
            success: true,
            message: 'Lấy tổng giá trị giỏ hàng thành công',
            data: {
                totalItems: parseInt(cartTotal.total_items) || 0,
                totalQuantity: parseInt(cartTotal.total_quantity) || 0,
                totalAmount: parseFloat(cartTotal.total_amount) || 0
            }
        });
    } catch (error) {
        console.error('Error in getCartTotal:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy tổng giá trị giỏ hàng',
            error: error.message
        });
    }
};

// Gộp giỏ hàng từ localStorage (guest) vào tài khoản người dùng
exports.mergeCarts = async (req, res) => {
    try {
        const { customerId, items } = req.body;

        // Validate required fields
        if (!customerId || !items || !Array.isArray(items)) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc (customerId, items array)'
            });
        }

        if (items.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Không có sản phẩm nào để gộp',
                data: {
                    mergedCount: 0,
                    items: []
                }
            });
        }

        const mergedItems = [];
        const errors = [];

        // Merge each item from guest cart
        for (const item of items) {
            try {
                const { productid, quantity, unitprice, imageurl } = item;

                // Validate item data
                if (!productid || !quantity || quantity <= 0) {
                    errors.push({
                        productid,
                        error: 'Thông tin sản phẩm không hợp lệ'
                    });
                    continue;
                }

                // Check if product exists
                const product = await Product.getById(productid);
                if (!product) {
                    errors.push({
                        productid,
                        error: 'Sản phẩm không tồn tại'
                    });
                    continue;
                }

                // Use provided price or get from product
                const finalUnitPrice = unitprice || product.price;

                // Merge cart item (will add or update existing)
                const cartItem = await Cart.mergeCartItem(customerId, productid, quantity, finalUnitPrice, imageurl);
                mergedItems.push(cartItem);

            } catch (itemError) {
                console.error(`Error merging item ${item.productid}:`, itemError);
                errors.push({
                    productid: item.productid,
                    error: itemError.message
                });
            }
        }

        // Get updated cart
        const cartItems = await Cart.getByCustomerId(customerId);
        const cartTotal = await Cart.getTotalByCustomerId(customerId);

        res.status(200).json({
            success: true,
            message: `Đã gộp ${mergedItems.length} sản phẩm vào giỏ hàng`,
            data: {
                mergedCount: mergedItems.length,
                items: cartItems,
                summary: {
                    totalItems: parseInt(cartTotal.total_items) || 0,
                    totalQuantity: parseInt(cartTotal.total_quantity) || 0,
                    totalAmount: parseFloat(cartTotal.total_amount) || 0
                },
                errors: errors.length > 0 ? errors : undefined
            }
        });

    } catch (error) {
        console.error('Error in mergeCarts:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi gộp giỏ hàng',
            error: error.message
        });
    }
};
