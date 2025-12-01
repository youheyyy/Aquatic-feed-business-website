// controllers/stockController.js
const Stock = require('../models/Stock');

// Lấy tất cả tồn kho
exports.getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.getAll();
    res.status(200).json({
      success: true,
      count: stocks.length,
      data: stocks
    });
  } catch (error) {
    console.error('Error in getAllStocks:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tồn kho',
      error: error.message
    });
  }
};

// Lấy tồn kho theo ID
exports.getStockById = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = await Stock.getById(id);
    
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tồn kho'
      });
    }
    
    res.status(200).json({
      success: true,
      data: stock
    });
  } catch (error) {
    console.error('Error in getStockById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin tồn kho',
      error: error.message
    });
  }
};

// Lấy tồn kho theo ProductID
exports.getStockByProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    const stocks = await Stock.getByProductId(productId);
    
    res.status(200).json({
      success: true,
      count: stocks.length,
      data: stocks
    });
  } catch (error) {
    console.error('Error in getStockByProductId:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tồn kho theo sản phẩm',
      error: error.message
    });
  }
};

// Lấy tồn kho theo WarehouseID
exports.getStockByWarehouseId = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    const stocks = await Stock.getByWarehouseId(warehouseId);
    
    res.status(200).json({
      success: true,
      count: stocks.length,
      data: stocks
    });
  } catch (error) {
    console.error('Error in getStockByWarehouseId:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tồn kho theo kho hàng',
      error: error.message
    });
  }
};

// Tạo tồn kho mới
exports.createStock = async (req, res) => {
  try {
    const { productid, warehouseid, quantity } = req.body;
    
    // Validate
    if (!productid || !warehouseid || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ thông tin (productid, warehouseid, quantity)'
      });
    }

    if (quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng không thể âm'
      });
    }
    
    const newStock = await Stock.create({ productid, warehouseid, quantity });
    
    res.status(201).json({
      success: true,
      message: 'Tạo tồn kho thành công',
      data: newStock
    });
  } catch (error) {
    console.error('Error in createStock:', error);
    
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Tồn kho đã tồn tại cho sản phẩm và kho này'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo tồn kho',
      error: error.message
    });
  }
};

// Cập nhật tồn kho
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { productid, warehouseid, quantity } = req.body;

    if (quantity !== undefined && quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng không thể âm'
      });
    }
    
    const updatedStock = await Stock.update(id, { productid, warehouseid, quantity });
    
    if (!updatedStock) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tồn kho'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Cập nhật tồn kho thành công',
      data: updatedStock
    });
  } catch (error) {
    console.error('Error in updateStock:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật tồn kho',
      error: error.message
    });
  }
};

// Cập nhật số lượng tồn kho
exports.updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body;
    
    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng không hợp lệ'
      });
    }

    const validOperations = ['set', 'add', 'subtract'];
    if (operation && !validOperations.includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Operation phải là: set, add, hoặc subtract'
      });
    }
    
    const updatedStock = await Stock.updateQuantity(id, quantity, operation || 'set');
    
    if (!updatedStock) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tồn kho'
      });
    }

    if (updatedStock.quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Không đủ số lượng trong kho'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Cập nhật số lượng thành công',
      data: updatedStock
    });
  } catch (error) {
    console.error('Error in updateStockQuantity:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật số lượng',
      error: error.message
    });
  }
};

// Xóa tồn kho
exports.deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedStock = await Stock.delete(id);
    
    if (!deletedStock) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tồn kho'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Xóa tồn kho thành công',
      data: deletedStock
    });
  } catch (error) {
    console.error('Error in deleteStock:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa tồn kho',
      error: error.message
    });
  }
};

// Lấy sản phẩm sắp hết hàng
exports.getLowStock = async (req, res) => {
  try {
    const threshold = req.query.threshold || 10;
    const stocks = await Stock.getLowStock(threshold);
    
    res.status(200).json({
      success: true,
      threshold: threshold,
      count: stocks.length,
      data: stocks
    });
  } catch (error) {
    console.error('Error in getLowStock:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách sản phẩm sắp hết',
      error: error.message
    });
  }
};

// Tổng hợp tồn kho
exports.getStockSummary = async (req, res) => {
  try {
    const summary = await Stock.getStockSummary();
    
    res.status(200).json({
      success: true,
      count: summary.length,
      data: summary
    });
  } catch (error) {
    console.error('Error in getStockSummary:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tổng hợp tồn kho',
      error: error.message
    });
  }
};

// Kiểm tra tồn kho
exports.checkAvailability = async (req, res) => {
  try {
    const { productId, warehouseId, quantity } = req.query;
    
    if (!productId || !warehouseId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp productId, warehouseId và quantity'
      });
    }
    
    const availability = await Stock.checkAvailability(productId, warehouseId, parseInt(quantity));
    
    res.status(200).json({
      success: true,
      data: availability
    });
  } catch (error) {
    console.error('Error in checkAvailability:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi kiểm tra tồn kho',
      error: error.message
    });
  }
};

module.exports = exports;