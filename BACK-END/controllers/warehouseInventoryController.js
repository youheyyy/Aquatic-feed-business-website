// controllers/warehouseInventoryController.js
const WarehouseInventory = require('../models/WarehouseInventory');

// Lấy tất cả tồn kho
exports.getAllInventory = async (req, res) => {
    try {
        const inventory = await WarehouseInventory.getAll();
        res.status(200).json({
            success: true,
            message: 'Lấy danh sách tồn kho thành công',
            data: inventory
        });
    } catch (error) {
        console.error('Error in getAllInventory:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách tồn kho',
            error: error.message
        });
    }
};

// Lấy tồn kho theo kho
exports.getInventoryByWarehouse = async (req, res) => {
    try {
        const { warehouseid } = req.params;
        const inventory = await WarehouseInventory.getByWarehouse(warehouseid);

        res.status(200).json({
            success: true,
            message: 'Lấy tồn kho theo kho thành công',
            data: inventory
        });
    } catch (error) {
        console.error('Error in getInventoryByWarehouse:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy tồn kho theo kho',
            error: error.message
        });
    }
};

// Lấy tồn kho theo sản phẩm
exports.getInventoryByProduct = async (req, res) => {
    try {
        const { productid } = req.params;
        const inventory = await WarehouseInventory.getByProduct(productid);

        res.status(200).json({
            success: true,
            message: 'Lấy tồn kho theo sản phẩm thành công',
            data: inventory
        });
    } catch (error) {
        console.error('Error in getInventoryByProduct:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy tồn kho theo sản phẩm',
            error: error.message
        });
    }
};

// Lấy sản phẩm sắp hết hàng
exports.getLowStockProducts = async (req, res) => {
    try {
        const { threshold } = req.query;
        const thresholdValue = threshold ? parseInt(threshold) : 10;

        const lowStock = await WarehouseInventory.getLowStock(thresholdValue);

        res.status(200).json({
            success: true,
            message: 'Lấy danh sách sản phẩm sắp hết hàng thành công',
            data: lowStock
        });
    } catch (error) {
        console.error('Error in getLowStockProducts:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách sản phẩm sắp hết hàng',
            error: error.message
        });
    }
};

// Cập nhật số lượng tồn kho
exports.updateInventoryQuantity = async (req, res) => {
    try {
        const { warehouseid, productid } = req.params;
        const { quantityChange } = req.body;

        // Validation
        if (!quantityChange || isNaN(quantityChange)) {
            return res.status(400).json({
                success: false,
                message: 'Số lượng thay đổi không hợp lệ'
            });
        }

        const updatedInventory = await WarehouseInventory.updateQuantity(
            warehouseid,
            productid,
            parseInt(quantityChange)
        );

        res.status(200).json({
            success: true,
            message: 'Cập nhật tồn kho thành công',
            data: updatedInventory
        });
    } catch (error) {
        console.error('Error in updateInventoryQuantity:', error);

        // Kiểm tra lỗi foreign key constraint
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Kho hoặc sản phẩm không tồn tại'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật tồn kho',
            error: error.message
        });
    }
};

// Lấy tổng tồn kho của sản phẩm
exports.getTotalStockByProduct = async (req, res) => {
    try {
        const { productid } = req.params;
        const totalStock = await WarehouseInventory.getTotalStockByProduct(productid);

        if (!totalStock) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lấy tổng tồn kho thành công',
            data: totalStock
        });
    } catch (error) {
        console.error('Error in getTotalStockByProduct:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy tổng tồn kho',
            error: error.message
        });
    }
};

// Lấy thống kê tồn kho theo kho
exports.getWarehouseStats = async (req, res) => {
    try {
        const { warehouseid } = req.params;
        const stats = await WarehouseInventory.getWarehouseStats(warehouseid);

        res.status(200).json({
            success: true,
            message: 'Lấy thống kê kho thành công',
            data: stats
        });
    } catch (error) {
        console.error('Error in getWarehouseStats:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thống kê kho',
            error: error.message
        });
    }
};
