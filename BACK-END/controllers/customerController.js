// controllers/customerController.js
const Customer = require('../models/Customer');

const customerController = {
  // Lấy tất cả khách hàng
  getAllCustomers: async (req, res) => {
    try {
      const customers = await Customer.getAll();
      res.status(200).json({
        success: true,
        data: customers,
        total: customers.length
      });
    } catch (error) {
      console.error('Error getting customers:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách khách hàng',
        error: error.message
      });
    }
  },

  // Lấy khách hàng theo ID
  getCustomerById: async (req, res) => {
    try {
      const { id } = req.params;
      const customer = await Customer.getById(id);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      res.status(200).json({
        success: true,
        data: customer
      });
    } catch (error) {
      console.error('Error getting customer:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin khách hàng',
        error: error.message
      });
    }
  },

  // Lấy khách hàng theo UserID
  getCustomerByUserId: async (req, res) => {
    try {
      const { userId } = req.params;
      const customer = await Customer.getByUserId(userId);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      res.status(200).json({
        success: true,
        data: customer
      });
    } catch (error) {
      console.error('Error getting customer by user ID:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin khách hàng',
        error: error.message
      });
    }
  },

  // Tạo khách hàng mới
  createCustomer: async (req, res) => {
    try {
      const { userId, fullName, address, city } = req.body;

      // Validate
      if (!userId || !fullName) {
        return res.status(400).json({
          success: false,
          message: 'UserID và họ tên là bắt buộc'
        });
      }

      // Kiểm tra user đã có customer chưa
      const existingCustomer = await Customer.getByUserId(userId);
      if (existingCustomer) {
        return res.status(400).json({
          success: false,
          message: 'User này đã có thông tin khách hàng'
        });
      }

      const customerData = {
        userId,
        fullName,
        address: address || null,
        city: city || null
      };

      const newCustomer = await Customer.create(customerData);

      res.status(201).json({
        success: true,
        message: 'Tạo khách hàng thành công',
        data: newCustomer
      });
    } catch (error) {
      console.error('Error creating customer:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo khách hàng',
        error: error.message
      });
    }
  },

  // Cập nhật thông tin khách hàng
  updateCustomer: async (req, res) => {
    try {
      const { id } = req.params;
      const { fullName, address, city } = req.body;

      // Kiểm tra khách hàng tồn tại
      const existingCustomer = await Customer.getById(id);
      if (!existingCustomer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      const customerData = {
        fullName: fullName || existingCustomer.fullname,
        address: address !== undefined ? address : existingCustomer.address,
        city: city !== undefined ? city : existingCustomer.city
      };

      const updatedCustomer = await Customer.update(id, customerData);

      res.status(200).json({
        success: true,
        message: 'Cập nhật khách hàng thành công',
        data: updatedCustomer
      });
    } catch (error) {
      console.error('Error updating customer:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật khách hàng',
        error: error.message
      });
    }
  },

  // Xóa khách hàng
  deleteCustomer: async (req, res) => {
    try {
      const { id } = req.params;

      // Kiểm tra khách hàng tồn tại
      const existingCustomer = await Customer.getById(id);
      if (!existingCustomer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      await Customer.delete(id);

      res.status(200).json({
        success: true,
        message: 'Xóa khách hàng thành công'
      });
    } catch (error) {
      console.error('Error deleting customer:', error);
      
      // Kiểm tra ràng buộc khóa ngoại
      if (error.code === '23503') {
        return res.status(400).json({
          success: false,
          message: 'Không thể xóa khách hàng vì đã có đơn hàng liên quan'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa khách hàng',
        error: error.message
      });
    }
  },

  // Tìm kiếm khách hàng
  searchCustomers: async (req, res) => {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập từ khóa tìm kiếm'
        });
      }

      const customers = await Customer.search(q);

      res.status(200).json({
        success: true,
        data: customers,
        total: customers.length
      });
    } catch (error) {
      console.error('Error searching customers:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tìm kiếm khách hàng',
        error: error.message
      });
    }
  },

  // Lấy đơn hàng của khách hàng
  getCustomerOrders: async (req, res) => {
    try {
      const { id } = req.params;

      // Kiểm tra khách hàng tồn tại
      const customer = await Customer.getById(id);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      const orders = await Customer.getOrders(id);

      res.status(200).json({
        success: true,
        data: orders,
        total: orders.length
      });
    } catch (error) {
      console.error('Error getting customer orders:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy đơn hàng của khách hàng',
        error: error.message
      });
    }
  },

  // Lấy thống kê khách hàng
  getCustomerStatistics: async (req, res) => {
    try {
      const { id } = req.params;

      // Kiểm tra khách hàng tồn tại
      const customer = await Customer.getById(id);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy khách hàng'
        });
      }

      const statistics = await Customer.getStatistics(id);

      res.status(200).json({
        success: true,
        data: {
          customer: {
            customerId: customer.customerid,
            fullName: customer.fullname,
            email: customer.email
          },
          statistics
        }
      });
    } catch (error) {
      console.error('Error getting customer statistics:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thống kê khách hàng',
        error: error.message
      });
    }
  }
};

module.exports = customerController;