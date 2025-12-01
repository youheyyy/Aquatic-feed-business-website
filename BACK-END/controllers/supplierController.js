// controllers/supplierController.js
const Supplier = require('../models/Supplier');

// Lấy tất cả nhà cung cấp
exports.getAllSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.getAll();
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách nhà cung cấp thành công',
      data: suppliers
    });
  } catch (error) {
    console.error('Error in getAllSuppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách nhà cung cấp',
      error: error.message
    });
  }
};

// Lấy nhà cung cấp theo ID
exports.getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.getById(id);
    
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhà cung cấp'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Lấy thông tin nhà cung cấp thành công',
      data: supplier
    });
  } catch (error) {
    console.error('Error in getSupplierById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin nhà cung cấp',
      error: error.message
    });
  }
};

// Tạo nhà cung cấp mới
exports.createSupplier = async (req, res) => {
  try {
    const { name, contactname, phone, email, address, contractdate, icon } = req.body;
    
    // Validation
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Tên và số điện thoại là bắt buộc'
      });
    }

    // Kiểm tra email đã tồn tại
    if (email) {
      const emailExists = await Supplier.checkEmailExists(email);
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email đã được sử dụng'
        });
      }
    }

    // Kiểm tra số điện thoại đã tồn tại
    const phoneExists = await Supplier.checkPhoneExists(phone);
    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại đã được sử dụng'
      });
    }

    const newSupplier = await Supplier.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Tạo nhà cung cấp thành công',
      data: newSupplier
    });
  } catch (error) {
    console.error('Error in createSupplier:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo nhà cung cấp',
      error: error.message
    });
  }
};

// Cập nhật nhà cung cấp
exports.updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, contactname, phone, email, address, contractdate, icon } = req.body;
    
    // Kiểm tra nhà cung cấp có tồn tại không
    const existingSupplier = await Supplier.getById(id);
    if (!existingSupplier) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhà cung cấp'
      });
    }

    // Validation
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Tên và số điện thoại là bắt buộc'
      });
    }

    // Kiểm tra email đã tồn tại (trừ supplier hiện tại)
    if (email) {
      const emailExists = await Supplier.checkEmailExists(email, id);
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email đã được sử dụng'
        });
      }
    }

    // Kiểm tra số điện thoại đã tồn tại (trừ supplier hiện tại)
    const phoneExists = await Supplier.checkPhoneExists(phone, id);
    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại đã được sử dụng'
      });
    }

    const updatedSupplier = await Supplier.update(id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Cập nhật nhà cung cấp thành công',
      data: updatedSupplier
    });
  } catch (error) {
    console.error('Error in updateSupplier:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật nhà cung cấp',
      error: error.message
    });
  }
};

// Xóa nhà cung cấp
exports.deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Kiểm tra nhà cung cấp có tồn tại không
    const existingSupplier = await Supplier.getById(id);
    if (!existingSupplier) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhà cung cấp'
      });
    }

    await Supplier.delete(id);
    
    res.status(200).json({
      success: true,
      message: 'Xóa nhà cung cấp thành công'
    });
  } catch (error) {
    console.error('Error in deleteSupplier:', error);
    
    // Kiểm tra lỗi foreign key constraint
    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa nhà cung cấp vì đang có sản phẩm liên kết'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa nhà cung cấp',
      error: error.message
    });
  }
};

// Tìm kiếm nhà cung cấp
exports.searchSuppliers = async (req, res) => {
  try {
    const { keyword } = req.query;
    
    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập từ khóa tìm kiếm'
      });
    }
    
    const suppliers = await Supplier.search(keyword);
    
    res.status(200).json({
      success: true,
      message: 'Tìm kiếm nhà cung cấp thành công',
      data: suppliers
    });
  } catch (error) {
    console.error('Error in searchSuppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tìm kiếm nhà cung cấp',
      error: error.message
    });
  }
};