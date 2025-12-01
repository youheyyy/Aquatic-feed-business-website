// controllers/deliveryController.js
const Delivery = require('../models/Delivery');

const deliveryController = {
  // Lấy tất cả deliveries
  getAllDeliveries: async (req, res) => {
    try {
      const deliveries = await Delivery.getAll();
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách deliveries thành công',
        data: deliveries
      });
    } catch (error) {
      console.error('Error in getAllDeliveries:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách deliveries',
        error: error.message
      });
    }
  },

  // Lấy delivery theo ID
  getDeliveryById: async (req, res) => {
    try {
      const { id } = req.params;
      const delivery = await Delivery.getById(id);
      
      if (!delivery) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy delivery'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin delivery thành công',
        data: delivery
      });
    } catch (error) {
      console.error('Error in getDeliveryById:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin delivery',
        error: error.message
      });
    }
  },

  // Lấy deliveries theo OrderID
  getDeliveriesByOrderId: async (req, res) => {
    try {
      const { orderId } = req.params;
      const deliveries = await Delivery.getByOrderId(orderId);
      
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách deliveries theo order thành công',
        data: deliveries
      });
    } catch (error) {
      console.error('Error in getDeliveriesByOrderId:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách deliveries',
        error: error.message
      });
    }
  },

  // Lấy deliveries theo EmployeeID
  getDeliveriesByEmployeeId: async (req, res) => {
    try {
      const { employeeId } = req.params;
      const deliveries = await Delivery.getByEmployeeId(employeeId);
      
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách deliveries theo nhân viên thành công',
        data: deliveries
      });
    } catch (error) {
      console.error('Error in getDeliveriesByEmployeeId:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách deliveries',
        error: error.message
      });
    }
  },

  // Lấy deliveries theo trạng thái
  getDeliveriesByStatus: async (req, res) => {
    try {
      const { status } = req.params;
      const deliveries = await Delivery.getByStatus(status);
      
      res.status(200).json({
        success: true,
        message: `Lấy danh sách deliveries với trạng thái ${status} thành công`,
        data: deliveries
      });
    } catch (error) {
      console.error('Error in getDeliveriesByStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách deliveries',
        error: error.message
      });
    }
  },

  // Tạo delivery mới
  createDelivery: async (req, res) => {
    try {
      const deliveryData = req.body;

      // Validate dữ liệu
      if (!deliveryData.orderid) {
        return res.status(400).json({
          success: false,
          message: 'orderid là bắt buộc'
        });
      }

      const newDelivery = await Delivery.create(deliveryData);
      
      res.status(201).json({
        success: true,
        message: 'Tạo delivery thành công',
        data: newDelivery
      });
    } catch (error) {
      console.error('Error in createDelivery:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo delivery',
        error: error.message
      });
    }
  },

  // Cập nhật delivery
  updateDelivery: async (req, res) => {
    try {
      const { id } = req.params;
      const deliveryData = req.body;

      const updatedDelivery = await Delivery.update(id, deliveryData);
      
      if (!updatedDelivery) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy delivery để cập nhật'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Cập nhật delivery thành công',
        data: updatedDelivery
      });
    } catch (error) {
      console.error('Error in updateDelivery:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật delivery',
        error: error.message
      });
    }
  },

  // Cập nhật trạng thái delivery
  updateDeliveryStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status là bắt buộc'
        });
      }

      const updatedDelivery = await Delivery.updateStatus(id, status);
      
      if (!updatedDelivery) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy delivery để cập nhật'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Cập nhật trạng thái delivery thành công',
        data: updatedDelivery
      });
    } catch (error) {
      console.error('Error in updateDeliveryStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật trạng thái delivery',
        error: error.message
      });
    }
  },

  // Xóa delivery
  deleteDelivery: async (req, res) => {
    try {
      const { id } = req.params;
      const deletedDelivery = await Delivery.delete(id);
      
      if (!deletedDelivery) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy delivery để xóa'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Xóa delivery thành công',
        data: deletedDelivery
      });
    } catch (error) {
      console.error('Error in deleteDelivery:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa delivery',
        error: error.message
      });
    }
  },

  // Thống kê deliveries theo trạng thái
  getDeliveryStatsByStatus: async (req, res) => {
    try {
      const stats = await Delivery.getStatsByStatus();
      
      res.status(200).json({
        success: true,
        message: 'Lấy thống kê deliveries thành công',
        data: stats
      });
    } catch (error) {
      console.error('Error in getDeliveryStatsByStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thống kê deliveries',
        error: error.message
      });
    }
  },

  // Lấy deliveries trong khoảng thời gian
  getDeliveriesByDateRange: async (req, res) => {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          message: 'startDate và endDate là bắt buộc'
        });
      }

      const deliveries = await Delivery.getByDateRange(startDate, endDate);
      
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách deliveries theo thời gian thành công',
        data: deliveries
      });
    } catch (error) {
      console.error('Error in getDeliveriesByDateRange:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách deliveries',
        error: error.message
      });
    }
  }
};

module.exports = deliveryController;