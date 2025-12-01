// src/controllers/userController.js
const UserModel = require('../models/User');

class UserController {
  // Lấy danh sách tất cả users
  static async getAllUsers(req, res) {
    try {
      const users = await UserModel.getAll();

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách users thành công',
        data: users,
        total: users.length
      });
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách users',
        error: error.message
      });
    }
  }

  // Lấy user theo ID
  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await UserModel.getById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin user thành công',
        data: user
      });
    } catch (error) {
      console.error('Error in getUserById:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin user',
        error: error.message
      });
    }
  }

  // Tạo user mới
  static async createUser(req, res) {
    try {
      const { username, password, phone, email, roleId, avata } = req.body;

      // Validation
      if (!username || !password || !email) {
        return res.status(400).json({
          success: false,
          message: 'Username, password và email là bắt buộc'
        });
      }

      // Kiểm tra username đã tồn tại
      const usernameExist = await UserModel.isUsernameExist(username);
      if (usernameExist) {
        return res.status(409).json({
          success: false,
          message: 'Username đã tồn tại'
        });
      }

      // Kiểm tra email đã tồn tại
      const emailExist = await UserModel.isEmailExist(email);
      if (emailExist) {
        return res.status(409).json({
          success: false,
          message: 'Email đã tồn tại'
        });
      }

      const newUser = await UserModel.create({
        username,
        password,
        phone,
        email,
        roleId,
        avata
      });

      res.status(201).json({
        success: true,
        message: 'Tạo user thành công',
        data: newUser
      });
    } catch (error) {
      console.error('Error in createUser:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo user',
        error: error.message
      });
    }
  }

  // Cập nhật user
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { username, phone, email, roleId, avata } = req.body;

      // Kiểm tra user có tồn tại
      const existUser = await UserModel.getById(id);
      if (!existUser) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      // Kiểm tra username mới đã tồn tại (nếu thay đổi)
      if (username && username !== existUser.username) {
        const usernameExist = await UserModel.isUsernameExist(username);
        if (usernameExist) {
          return res.status(409).json({
            success: false,
            message: 'Username đã tồn tại'
          });
        }
      }

      // Kiểm tra email mới đã tồn tại (nếu thay đổi)
      if (email && email !== existUser.email) {
        const emailExist = await UserModel.isEmailExist(email);
        if (emailExist) {
          return res.status(409).json({
            success: false,
            message: 'Email đã tồn tại'
          });
        }
      }

      const updatedUser = await UserModel.update(id, {
        username,
        phone,
        email,
        roleId,
        avata
      });

      res.status(200).json({
        success: true,
        message: 'Cập nhật user thành công',
        data: updatedUser
      });
    } catch (error) {
      console.error('Error in updateUser:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật user',
        error: error.message
      });
    }
  }

  // Đổi mật khẩu
  static async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Mật khẩu cũ và mật khẩu mới là bắt buộc'
        });
      }

      // Lấy thông tin user
      const user = await UserModel.findByUsername((await UserModel.getById(id)).username);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      // Xác thực mật khẩu cũ
      const isValidPassword = await UserModel.verifyPassword(oldPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Mật khẩu cũ không chính xác'
        });
      }

      await UserModel.changePassword(id, newPassword);

      res.status(200).json({
        success: true,
        message: 'Đổi mật khẩu thành công'
      });
    } catch (error) {
      console.error('Error in changePassword:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi đổi mật khẩu',
        error: error.message
      });
    }
  }

  // Xóa user
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;

      const existUser = await UserModel.getById(id);
      if (!existUser) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      await UserModel.delete(id);

      res.status(200).json({
        success: true,
        message: 'Xóa user thành công'
      });
    } catch (error) {
      console.error('Error in deleteUser:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa user',
        error: error.message
      });
    }
  }

  // ========== CHỨC NĂNG PHÂN QUYỀN MỚI ==========

  // Cấp quyền cho user
  static async assignRole(req, res) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      if (!roleId) {
        return res.status(400).json({
          success: false,
          message: 'Role ID là bắt buộc'
        });
      }

      // Kiểm tra user có tồn tại
      const existUser = await UserModel.getById(id);
      if (!existUser) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      // Kiểm tra role có tồn tại
      const roleExists = await UserModel.isRoleExist(roleId);
      if (!roleExists) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy role'
        });
      }

      const updatedUser = await UserModel.assignRole(id, roleId);

      res.status(200).json({
        success: true,
        message: 'Cấp quyền thành công',
        data: updatedUser
      });
    } catch (error) {
      console.error('Error in assignRole:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cấp quyền',
        error: error.message
      });
    }
  }

  // Lấy danh sách users theo role
  static async getUsersByRole(req, res) {
    try {
      const { roleId } = req.params;

      // Kiểm tra role có tồn tại
      const roleExists = await UserModel.isRoleExist(roleId);
      if (!roleExists) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy role'
        });
      }

      const users = await UserModel.getUsersByRole(roleId);

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách users theo role thành công',
        data: users,
        total: users.length
      });
    } catch (error) {
      console.error('Error in getUsersByRole:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách users theo role',
        error: error.message
      });
    }
  }

  // Lấy tất cả roles
  static async getAllRoles(req, res) {
    try {
      const roles = await UserModel.getAllRoles();

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách roles thành công',
        data: roles,
        total: roles.length
      });
    } catch (error) {
      console.error('Error in getAllRoles:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách roles',
        error: error.message
      });
    }
  }

  // Lấy permissions của một user
  static async getUserPermissions(req, res) {
    try {
      const { id } = req.params;

      const user = await UserModel.getById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      const permissions = await UserModel.getUserPermissions(id);

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách permissions thành công',
        data: {
          userId: id,
          username: user.username,
          roleId: user.roleid,
          roleName: user.rolename,
          permissions: permissions
        }
      });
    } catch (error) {
      console.error('Error in getUserPermissions:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy permissions',
        error: error.message
      });
    }
  }

  // Kiểm tra user có quyền cụ thể không
  static async checkUserPermission(req, res) {
    try {
      const { id } = req.params;
      const { permission } = req.query;

      if (!permission) {
        return res.status(400).json({
          success: false,
          message: 'Tên permission là bắt buộc'
        });
      }

      const user = await UserModel.getById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      const hasPermission = await UserModel.checkUserPermission(id, permission);

      res.status(200).json({
        success: true,
        message: 'Kiểm tra permission thành công',
        data: {
          userId: id,
          username: user.username,
          permission: permission,
          hasPermission: hasPermission
        }
      });
    } catch (error) {
      console.error('Error in checkUserPermission:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi kiểm tra permission',
        error: error.message
      });
    }
  }

  // Cập nhật nhiều users cùng lúc (Bulk update roles)
  static async bulkAssignRole(req, res) {
    try {
      const { userIds, roleId } = req.body;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Danh sách user IDs là bắt buộc'
        });
      }

      if (!roleId) {
        return res.status(400).json({
          success: false,
          message: 'Role ID là bắt buộc'
        });
      }

      // Kiểm tra role có tồn tại
      const roleExists = await UserModel.isRoleExist(roleId);
      if (!roleExists) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy role'
        });
      }

      const result = await UserModel.bulkAssignRole(userIds, roleId);

      res.status(200).json({
        success: true,
        message: `Cập nhật quyền cho ${result.length} users thành công`,
        data: result
      });
    } catch (error) {
      console.error('Error in bulkAssignRole:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật quyền hàng loạt',
        error: error.message
      });
    }
  }
}

module.exports = UserController;