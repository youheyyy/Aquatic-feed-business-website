// controllers/employeeController.js
const Employee = require('../models/Employee');

const employeeController = {
  // Lấy tất cả nhân viên
  getAllEmployees: async (req, res) => {
    try {
      const employees = await Employee.getAll();
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách nhân viên thành công',
        data: employees,
        total: employees.length
      });
    } catch (error) {
      console.error('Error in getAllEmployees:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách nhân viên',
        error: error.message
      });
    }
  },

  // Lấy nhân viên theo ID
  getEmployeeById: async (req, res) => {
    try {
      const { id } = req.params;
      const employee = await Employee.getById(id);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin nhân viên thành công',
        data: employee
      });
    } catch (error) {
      console.error('Error in getEmployeeById:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin nhân viên',
        error: error.message
      });
    }
  },

  // Lấy nhân viên theo UserID
  getEmployeeByUserId: async (req, res) => {
    try {
      const { userid } = req.params;
      const employee = await Employee.getByUserId(userid);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên với UserID này'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin nhân viên thành công',
        data: employee
      });
    } catch (error) {
      console.error('Error in getEmployeeByUserId:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin nhân viên',
        error: error.message
      });
    }
  },

  // Tạo nhân viên mới
  createEmployee: async (req, res) => {
    try {
      const { username, password, fullname, position, salary, gender, phone, email } = req.body;

      // Validation
      if (!username || !password || !fullname || !position) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp đầy đủ thông tin bắt buộc (username, password, fullname, position)'
        });
      }

      // Import User model
      const User = require('../models/User');

      // Kiểm tra username đã tồn tại chưa
      const existingUser = await User.findByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Username đã tồn tại'
        });
      }

      // Tạo user mới với role Employee (roleid = 2)
      const newUser = await User.create({
        username,
        password,
        phone: phone || null,
        email: email || null,
        roleId: 2  // Employee role
      });

      // Tạo employee với userid vừa tạo
      const newEmployee = await Employee.create({
        userid: newUser.userid,
        fullname,
        position,
        salary: salary || null,
        gender: gender || null,
        phone: phone || null,
        email: email || null
      });

      res.status(201).json({
        success: true,
        message: 'Tạo nhân viên mới thành công',
        data: newEmployee
      });
    } catch (error) {
      console.error('Error in createEmployee:', error);

      // Check for unique constraint violation
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'Thông tin đã được sử dụng (username hoặc email trùng lặp)'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo nhân viên mới',
        error: error.message
      });
    }
  },

  // Cập nhật thông tin nhân viên
  updateEmployee: async (req, res) => {
    try {
      const { id } = req.params;
      const { fullname, position, salary, gender, phone, email } = req.body;

      // Check if employee exists
      const existingEmployee = await Employee.getById(id);
      if (!existingEmployee) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên'
        });
      }

      const updatedEmployee = await Employee.update(id, {
        fullname: fullname || existingEmployee.fullname,
        position: position || existingEmployee.position,
        salary: salary !== undefined ? salary : existingEmployee.salary,
        gender: gender || existingEmployee.gender,
        phone: phone || existingEmployee.phone,
        email: email || existingEmployee.email
      });

      res.status(200).json({
        success: true,
        message: 'Cập nhật thông tin nhân viên thành công',
        data: updatedEmployee
      });
    } catch (error) {
      console.error('Error in updateEmployee:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật thông tin nhân viên',
        error: error.message
      });
    }
  },

  // Xóa nhân viên
  deleteEmployee: async (req, res) => {
    try {
      const { id } = req.params;

      // Check if employee exists
      const existingEmployee = await Employee.getById(id);
      if (!existingEmployee) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên'
        });
      }

      await Employee.delete(id);

      res.status(200).json({
        success: true,
        message: 'Xóa nhân viên thành công'
      });
    } catch (error) {
      console.error('Error in deleteEmployee:', error);

      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return res.status(400).json({
          success: false,
          message: 'Không thể xóa nhân viên vì có dữ liệu liên quan (đơn hàng, giao hàng...)'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa nhân viên',
        error: error.message
      });
    }
  },

  // Tìm kiếm nhân viên
  searchEmployees: async (req, res) => {
    try {
      const { keyword } = req.query;

      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp từ khóa tìm kiếm'
        });
      }

      const employees = await Employee.search(keyword);

      res.status(200).json({
        success: true,
        message: 'Tìm kiếm nhân viên thành công',
        data: employees,
        total: employees.length
      });
    } catch (error) {
      console.error('Error in searchEmployees:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tìm kiếm nhân viên',
        error: error.message
      });
    }
  },

  // Lấy nhân viên theo vị trí
  getEmployeesByPosition: async (req, res) => {
    try {
      const { position } = req.params;
      const employees = await Employee.getByPosition(position);

      res.status(200).json({
        success: true,
        message: `Lấy danh sách nhân viên vị trí ${position} thành công`,
        data: employees,
        total: employees.length
      });
    } catch (error) {
      console.error('Error in getEmployeesByPosition:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách nhân viên theo vị trí',
        error: error.message
      });
    }
  }
};

module.exports = employeeController;