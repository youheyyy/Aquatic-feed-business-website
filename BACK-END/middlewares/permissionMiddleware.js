// src/middlewares/permissionMiddleware.js
const UserModel = require('../models/User');

/**
 * Middleware kiểm tra user có permission cụ thể
 * @param {string} permissionName - Tên permission cần kiểm tra
 */
const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized - User ID not found'
        });
      }

      // Admin có tất cả quyền
      if (req.user.roleId === 1) {
        return next();
      }

      // Kiểm tra permission
      const hasPermission = await UserModel.checkUserPermission(userId, permissionName);

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Bạn không có quyền: ${permissionName}`
        });
      }

      next();
    } catch (error) {
      console.error('Error in checkPermission middleware:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi kiểm tra quyền',
        error: error.message
      });
    }
  };
};

/**
 * Middleware kiểm tra user có một trong các permissions
 * @param {Array<string>} permissions - Danh sách permissions
 */
const checkAnyPermission = (permissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized - User ID not found'
        });
      }

      // Admin có tất cả quyền
      if (req.user.roleId === 1) {
        return next();
      }

      // Kiểm tra có ít nhất 1 permission
      let hasAnyPermission = false;
      for (const permission of permissions) {
        const result = await UserModel.checkUserPermission(userId, permission);
        if (result) {
          hasAnyPermission = true;
          break;
        }
      }

      if (!hasAnyPermission) {
        return res.status(403).json({
          success: false,
          message: `Bạn không có quyền thực hiện hành động này`
        });
      }

      next();
    } catch (error) {
      console.error('Error in checkAnyPermission middleware:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi kiểm tra quyền',
        error: error.message
      });
    }
  };
};

/**
 * Middleware kiểm tra user có tất cả các permissions
 * @param {Array<string>} permissions - Danh sách permissions
 */
const checkAllPermissions = (permissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized - User ID not found'
        });
      }

      // Admin có tất cả quyền
      if (req.user.roleId === 1) {
        return next();
      }

      // Kiểm tra tất cả permissions
      for (const permission of permissions) {
        const result = await UserModel.checkUserPermission(userId, permission);
        if (!result) {
          return res.status(403).json({
            success: false,
            message: `Bạn không có quyền: ${permission}`
          });
        }
      }

      next();
    } catch (error) {
      console.error('Error in checkAllPermissions middleware:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi kiểm tra quyền',
        error: error.message
      });
    }
  };
};

module.exports = {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions
};