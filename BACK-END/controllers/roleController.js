// controllers/roleController.js
const Role = require('../models/Role');

// Lấy tất cả roles
exports.getAllRoles = async (req, res) => {
  try {
    const roles = await Role.getAll();
    
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách roles thành công',
      data: roles,
      count: roles.length
    });
  } catch (error) {
    console.error('Error in getAllRoles:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách roles',
      error: error.message
    });
  }
};

// Lấy role theo ID
exports.getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.getById(id);
    
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy role'
      });
    }

    // Lấy thêm số lượng users của role này
    const userCount = await Role.countUsersByRole(id);
    
    res.status(200).json({
      success: true,
      message: 'Lấy thông tin role thành công',
      data: {
        ...role,
        user_count: userCount
      }
    });
  } catch (error) {
    console.error('Error in getRoleById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin role',
      error: error.message
    });
  }
};

// Tạo role mới
exports.createRole = async (req, res) => {
  try {
    const { rolename } = req.body;

    // Validate
    if (!rolename || rolename.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Tên role không được để trống'
      });
    }

    // Kiểm tra role đã tồn tại chưa
    const existingRole = await Role.getByName(rolename);
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: 'Tên role đã tồn tại'
      });
    }

    const newRole = await Role.create({ rolename: rolename.trim() });
    
    res.status(201).json({
      success: true,
      message: 'Tạo role thành công',
      data: newRole
    });
  } catch (error) {
    console.error('Error in createRole:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo role',
      error: error.message
    });
  }
};

// Cập nhật role
exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { rolename } = req.body;

    // Validate
    if (!rolename || rolename.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Tên role không được để trống'
      });
    }

    // Kiểm tra role có tồn tại không
    const existingRole = await Role.getById(id);
    if (!existingRole) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy role'
      });
    }

    // Kiểm tra tên role mới có bị trùng không (trừ chính nó)
    const duplicateRole = await Role.getByName(rolename);
    if (duplicateRole && duplicateRole.roleid !== parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: 'Tên role đã tồn tại'
      });
    }

    const updatedRole = await Role.update(id, { rolename: rolename.trim() });
    
    res.status(200).json({
      success: true,
      message: 'Cập nhật role thành công',
      data: updatedRole
    });
  } catch (error) {
    console.error('Error in updateRole:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật role',
      error: error.message
    });
  }
};

// Xóa role
exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra role có tồn tại không
    const existingRole = await Role.getById(id);
    if (!existingRole) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy role'
      });
    }

    const deletedRole = await Role.delete(id);
    
    res.status(200).json({
      success: true,
      message: 'Xóa role thành công',
      data: deletedRole
    });
  } catch (error) {
    console.error('Error in deleteRole:', error);
    
    if (error.message.includes('đang có người dùng sử dụng')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa role',
      error: error.message
    });
  }
};

// Lấy danh sách users theo role
exports.getUsersByRole = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra role có tồn tại không
    const role = await Role.getById(id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy role'
      });
    }

    const users = await Role.getUsersByRole(id);
    
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách users theo role thành công',
      data: {
        role: role,
        users: users,
        count: users.length
      }
    });
  } catch (error) {
    console.error('Error in getUsersByRole:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách users',
      error: error.message
    });
  }
};