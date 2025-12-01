// controllers/categoryController.js
const Category = require('../models/Category');

// Lấy tất cả danh mục
const getAllCategories = async (req, res) => {
  try {
    const withProductCount = req.query.withProductCount === 'true';
    
    let categories;
    if (withProductCount) {
      categories = await Category.getAllWithProductCount();
    } else {
      categories = await Category.getAll();
    }

    res.status(200).json({
      success: true,
      message: 'Lấy danh sách danh mục thành công',
      data: categories,
      total: categories.length
    });
  } catch (error) {
    console.error('Error in getAllCategories:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách danh mục',
      error: error.message
    });
  }
};

// Lấy danh mục theo ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.getById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lấy thông tin danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin danh mục',
      error: error.message
    });
  }
};

// Tạo danh mục mới
const createCategory = async (req, res) => {
  try {
    const { categoryname, description, imagecategory } = req.body;

    // Validate dữ liệu đầu vào
    if (!categoryname || categoryname.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục không được để trống'
      });
    }

    const categoryData = {
      categoryname: categoryname.trim(),
      description: description?.trim() || null,
      imagecategory: imagecategory?.trim() || null
    };

    const newCategory = await Category.create(categoryData);

    res.status(201).json({
      success: true,
      message: 'Tạo danh mục mới thành công',
      data: newCategory
    });
  } catch (error) {
    console.error('Error in createCategory:', error);
    
    // Xử lý lỗi unique constraint
    if (error.code === '23505') {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục đã tồn tại'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo danh mục mới',
      error: error.message
    });
  }
};

// Cập nhật danh mục
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryname, description, imagecategory } = req.body;

    // Kiểm tra danh mục có tồn tại không
    const existingCategory = await Category.getById(id);
    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    const categoryData = {
      categoryname: categoryname?.trim() || null,
      description: description?.trim() || null,
      imagecategory: imagecategory?.trim() || null
    };

    const updatedCategory = await Category.update(id, categoryData);

    res.status(200).json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in updateCategory:', error);
    
    // Xử lý lỗi unique constraint
    if (error.code === '23505') {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục đã tồn tại'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật danh mục',
      error: error.message
    });
  }
};

// Xóa danh mục
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra danh mục có tồn tại không
    const existingCategory = await Category.getById(id);
    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    await Category.delete(id);

    res.status(200).json({
      success: true,
      message: 'Xóa danh mục thành công'
    });
  } catch (error) {
    console.error('Error in deleteCategory:', error);
    
    // Xử lý lỗi foreign key constraint
    if (error.message.includes('đang có sản phẩm sử dụng')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa danh mục',
      error: error.message
    });
  }
};

// Tìm kiếm danh mục
const searchCategories = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập từ khóa tìm kiếm'
      });
    }

    const categories = await Category.search(q.trim());

    res.status(200).json({
      success: true,
      message: 'Tìm kiếm danh mục thành công',
      data: categories,
      total: categories.length
    });
  } catch (error) {
    console.error('Error in searchCategories:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tìm kiếm danh mục',
      error: error.message
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  searchCategories
};