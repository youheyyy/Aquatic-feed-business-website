// src/controllers/authController.js
const UserModel = require('../models/User');
const Customer = require('../models/Customer');
const jwt = require('jsonwebtoken');

class AuthController {
  // Tạo access token
  static generateAccessToken(userId, username, roleId) {
    return jwt.sign(
      { userId, username, roleId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
  }

  // Tạo refresh token
  static generateRefreshToken(userId) {
    return jwt.sign(
      { userId },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
    );
  }

  // Đăng ký
  static async register(req, res) {
    try {
      const { username, password, email, phone, roleId, avata, fullName, address, city } = req.body;

      // Validation
      if (!username || !password || !email) {
        return res.status(400).json({
          success: false,
          message: 'Username, password và email là bắt buộc'
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Email không hợp lệ'
        });
      }

      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Mật khẩu phải có ít nhất 6 ký tự'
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
          message: 'Email đã được sử dụng'
        });
      }

      // Tạo user mới
      const newUser = await UserModel.create({
        username,
        password,
        phone,
        email,
        roleId: roleId || 2, // Mặc định là role User
        avata
      });

      // Tự động tạo customer record cho user mới (chỉ cho role User)
      let newCustomer = null;
      if ((roleId || 2) === 2) {
        try {
          newCustomer = await Customer.create({
            userId: newUser.userid,
            fullName: fullName || username, // Sử dụng username nếu không có fullName
            address: address || null,
            city: city || null
          });
          console.log('Customer record created:', newCustomer);
        } catch (customerError) {
          console.error('Error creating customer record:', customerError);
          // Không throw error, vẫn cho phép đăng ký thành công
          // Customer có thể được tạo sau
        }
      }

      // Tạo tokens
      const accessToken = AuthController.generateAccessToken(
        newUser.userid,
        newUser.username,
        newUser.roleid
      );
      const refreshToken = AuthController.generateRefreshToken(newUser.userid);

      res.status(201).json({
        success: true,
        message: 'Đăng ký thành công',
        data: {
          user: {
            userId: newUser.userid,
            username: newUser.username,
            email: newUser.email,
            phone: newUser.phone,
            roleId: newUser.roleid,
            avata: newUser.avata
          },
          customer: newCustomer ? {
            customerId: newCustomer.customerid,
            fullName: newCustomer.fullname,
            address: newCustomer.address,
            city: newCustomer.city
          } : null,
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Error in register:', error);

      // Xử lý lỗi duplicate key từ PostgreSQL
      if (error.code === '23505') {
        // Unique constraint violation
        if (error.constraint === 'users_username_key') {
          return res.status(409).json({
            success: false,
            message: 'Username đã tồn tại. Vui lòng chọn username khác.'
          });
        }
        if (error.constraint === 'users_email_key') {
          return res.status(409).json({
            success: false,
            message: 'Email đã được sử dụng. Vui lòng sử dụng email khác.'
          });
        }
        // Lỗi duplicate khác
        return res.status(409).json({
          success: false,
          message: 'Thông tin đã tồn tại trong hệ thống'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi khi đăng ký',
        error: error.message
      });
    }
  }

  // Đăng nhập
  static async login(req, res) {
    try {
      const { username, password } = req.body;

      // Validation
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username và password là bắt buộc'
        });
      }

      // Tìm user theo username
      const user = await UserModel.findByUsername(username);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Username hoặc password không chính xác'
        });
      }

      // Xác thực password
      const isValidPassword = await UserModel.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Username hoặc password không chính xác'
        });
      }

      // Tạo tokens
      const accessToken = AuthController.generateAccessToken(
        user.userid,
        user.username,
        user.roleid
      );
      const refreshToken = AuthController.generateRefreshToken(user.userid);

      // Lấy thông tin role
      const userWithRole = await UserModel.getById(user.userid);

      // Lấy thông tin customer (thử cho tất cả các role)
      let customerData = null;
      console.log('🔍 User roleId:', user.roleid);

      try {
        console.log('🔍 Fetching customer for userId:', user.userid);
        let customer = await Customer.getByUserId(user.userid);

        // Nếu không tìm thấy customer, tự động tạo mới
        if (!customer) {
          console.log('⚠️ No customer record found. Creating one automatically...');
          try {
            customer = await Customer.create({
              userId: user.userid,
              fullName: user.username, // Dùng username làm tên mặc định
              address: null,
              city: null
            });
            console.log('✅ Auto-created customer record:', customer);
          } catch (createError) {
            console.error('❌ Failed to auto-create customer:', createError);
          }
        }

        console.log('🔍 Customer found/created:', customer);
        if (customer) {
          customerData = {
            customerId: customer.customerid,
            fullName: customer.fullname,
            address: customer.address,
            city: customer.city
          };
          console.log('✅ Customer data prepared:', customerData);
        }
      } catch (customerError) {
        console.error('❌ Error fetching/creating customer data:', customerError);
        // Không throw error, vẫn cho phép đăng nhập thành công
      }

      res.status(200).json({
        success: true,
        message: 'Đăng nhập thành công',
        data: {
          user: {
            userId: user.userid,
            username: user.username,
            email: user.email,
            phone: user.phone,
            roleId: user.roleid,
            roleName: userWithRole.rolename,
            avata: user.avata
          },
          customer: customerData,
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Error in login:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi đăng nhập',
        error: error.message
      });
    }
  }

  // Làm mới access token
  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token là bắt buộc'
        });
      }

      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

      // Lấy thông tin user
      const user = await UserModel.getById(decoded.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User không tồn tại'
        });
      }

      // Tạo access token mới
      const newAccessToken = AuthController.generateAccessToken(
        user.userid,
        user.username,
        user.roleid
      );

      res.status(200).json({
        success: true,
        message: 'Làm mới token thành công',
        data: {
          accessToken: newAccessToken
        }
      });
    } catch (error) {
      console.error('Error in refreshToken:', error);

      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Refresh token không hợp lệ'
        });
      }

      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Refresh token đã hết hạn'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi khi làm mới token',
        error: error.message
      });
    }
  }

  // Lấy thông tin user hiện tại (từ token)
  static async getMe(req, res) {
    try {
      // req.user được set từ middleware verifyToken
      const user = await UserModel.getById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User không tồn tại'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin thành công',
        data: {
          userId: user.userid,
          username: user.username,
          email: user.email,
          phone: user.phone,
          roleId: user.roleid,
          roleName: user.rolename,
          avata: user.avata
        }
      });
    } catch (error) {
      console.error('Error in getMe:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin user',
        error: error.message
      });
    }
  }

  // Đăng xuất (client side sẽ xóa token)
  static async logout(req, res) {
    try {
      // Với JWT, logout thường được xử lý ở client bằng cách xóa token
      // Nếu cần blacklist token, có thể lưu vào Redis hoặc database

      res.status(200).json({
        success: true,
        message: 'Đăng xuất thành công'
      });
    } catch (error) {
      console.error('Error in logout:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi đăng xuất',
        error: error.message
      });
    }
  }
}

module.exports = AuthController;