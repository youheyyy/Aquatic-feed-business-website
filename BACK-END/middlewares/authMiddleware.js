// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

// Middleware xác thực token
const verifyToken = (req, res, next) => {
  try {
    // Lấy token từ header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token không được cung cấp'
      });
    }

    // Verify token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({
            success: false,
            message: 'Token đã hết hạn'
          });
        }
        
        return res.status(403).json({
          success: false,
          message: 'Token không hợp lệ'
        });
      }

      // Lưu thông tin user vào request
      req.user = decoded;
      next();
    });
  } catch (error) {
    console.error('Error in verifyToken:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi xác thực token',
      error: error.message
    });
  }
};

// Middleware kiểm tra role
const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Chưa xác thực'
        });
      }

      // Kiểm tra role của user có trong danh sách allowedRoles không
      if (!allowedRoles.includes(req.user.roleId)) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền truy cập'
        });
      }

      next();
    } catch (error) {
      console.error('Error in verifyRole:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi kiểm tra quyền',
        error: error.message
      });
    }
  };
};

// Middleware kiểm tra quyền Admin
const verifyAdmin = (req, res, next) => {
  return verifyRole(1)(req, res, next); // 1 = Admin role
};

// Middleware kiểm tra user chỉ có thể thao tác với chính mình hoặc Admin có thể thao tác với tất cả
const verifyOwnerOrAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Chưa xác thực'
      });
    }

    const userId = parseInt(req.params.id);
    
    // Admin có thể thao tác với tất cả
    if (req.user.roleId === 1) {
      return next();
    }

    // User chỉ có thể thao tác với chính mình
    if (req.user.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Bạn chỉ có thể thao tác với tài khoản của mình'
      });
    }

    next();
  } catch (error) {
    console.error('Error in verifyOwnerOrAdmin:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi kiểm tra quyền',
      error: error.message
    });
  }
};

module.exports = {
  verifyToken,
  verifyRole,
  verifyAdmin,
  verifyOwnerOrAdmin
};