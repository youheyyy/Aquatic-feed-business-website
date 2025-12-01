// controllers/productController.js
const Product = require('../models/Product');

// Lấy tất cả sản phẩm
exports.getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const result = await Product.getAll(page, limit, search);
    
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách sản phẩm thành công',
      ...result
    });
  } catch (error) {
    console.error('Error in getAllProducts:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách sản phẩm',
      error: error.message
    });
  }
};

// Lấy sản phẩm theo ID
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.getById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Lấy thông tin sản phẩm thành công',
      data: product
    });
  } catch (error) {
    console.error('Error in getProductById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin sản phẩm',
      error: error.message
    });
  }
};

// Tạo sản phẩm mới
exports.createProduct = async (req, res) => {
  try {
    const {
      supplierid,
      name,
      description,
      unit,
      price,
      expirydate,
      imgproduct,
      categoryid,
      weight
    } = req.body;

    // Validate required fields
    if (!name || !price || !unit) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin bắt buộc (name, price, unit)'
      });
    }

    // Validate price
    if (price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Giá sản phẩm phải lớn hơn 0'
      });
    }

    const newProduct = await Product.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Tạo sản phẩm mới thành công',
      data: newProduct
    });
  } catch (error) {
    console.error('Error in createProduct:', error);
    
    // Handle unique constraint violation
    if (error.code === '23505') {
      return res.status(400).json({
        success: false,
        message: 'Sản phẩm đã tồn tại'
      });
    }
    
    // Handle foreign key violation
    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'Supplier hoặc Category không tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo sản phẩm mới',
      error: error.message
    });
  }
};

// Cập nhật sản phẩm
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate price if provided
    if (updateData.price !== undefined && updateData.price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Giá sản phẩm phải lớn hơn 0'
      });
    }

    // Check if product exists
    const existingProduct = await Product.getById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const updatedProduct = await Product.update(id, updateData);
    
    res.status(200).json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: updatedProduct
    });
  } catch (error) {
    console.error('Error in updateProduct:', error);
    
    // Handle foreign key violation
    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'Supplier hoặc Category không tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật sản phẩm',
      error: error.message
    });
  }
};

// Xóa sản phẩm
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const existingProduct = await Product.getById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    await Product.delete(id);
    
    res.status(200).json({
      success: true,
      message: 'Xóa sản phẩm thành công'
    });
  } catch (error) {
    console.error('Error in deleteProduct:', error);
    
    // Handle foreign key constraint (product is referenced elsewhere)
    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa sản phẩm vì đang được sử dụng trong đơn hàng hoặc kho'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa sản phẩm',
      error: error.message
    });
  }
};

// Lấy sản phẩm theo category
exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const result = await Product.getByCategory(categoryId, page, limit);
    
    res.status(200).json({
      success: true,
      message: 'Lấy sản phẩm theo danh mục thành công',
      ...result
    });
  } catch (error) {
    console.error('Error in getProductsByCategory:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy sản phẩm theo danh mục',
      error: error.message
    });
  }
};

// Lấy sản phẩm theo supplier
exports.getProductsBySupplier = async (req, res) => {
  try {
    const { supplierId } = req.params;
    
    const products = await Product.getBySupplier(supplierId);
    
    res.status(200).json({
      success: true,
      message: 'Lấy sản phẩm theo nhà cung cấp thành công',
      data: products
    });
  } catch (error) {
    console.error('Error in getProductsBySupplier:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy sản phẩm theo nhà cung cấp',
      error: error.message
    });
  }
};

// Lấy sản phẩm sắp hết hạn
exports.getExpiringSoon = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    const products = await Product.getExpiringSoon(days);
    
    res.status(200).json({
      success: true,
      message: `Lấy sản phẩm sắp hết hạn trong ${days} ngày thành công`,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Error in getExpiringSoon:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy sản phẩm sắp hết hạn',
      error: error.message
    });
  }
};

// Lấy sản phẩm sắp hết hàng
exports.getLowStock = async (req, res) => {
  try {
    const { threshold = 10 } = req.query;
    
    const products = await Product.getLowStock(threshold);
    
    res.status(200).json({
      success: true,
      message: `Lấy sản phẩm có tồn kho <= ${threshold} thành công`,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Error in getLowStock:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy sản phẩm sắp hết hàng',
      error: error.message
    });
  }
};

// Thống kê sản phẩm
exports.getStatistics = async (req, res) => {
  try {
    const stats = await Product.getStatistics();
    
    res.status(200).json({
      success: true,
      message: 'Lấy thống kê sản phẩm thành công',
      data: stats
    });
  } catch (error) {
    console.error('Error in getStatistics:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê sản phẩm',
      error: error.message
    });
  }
};