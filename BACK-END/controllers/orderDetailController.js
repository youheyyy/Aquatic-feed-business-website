// controllers/orderDetailController.js
const OrderDetail = require('../models/OrderDetail');

class OrderDetailController {
  // Tạo chi tiết đơn hàng mới
  static async createOrderDetail(req, res) {
    try {
      const { orderid, productid, quantity, unitprice } = req.body;

      // Validate input
      if (!orderid || !productid || !quantity || !unitprice) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp đầy đủ thông tin: orderid, productid, quantity, unitprice'
        });
      }

      // Kiểm tra xem sản phẩm đã có trong đơn hàng chưa
      const existingDetail = await OrderDetail.checkProductInOrder(orderid, productid);
      if (existingDetail) {
        return res.status(400).json({
          success: false,
          message: 'Sản phẩm này đã có trong đơn hàng'
        });
      }

      const orderDetail = await OrderDetail.create({
        orderid,
        productid,
        quantity,
        unitprice
      });

      res.status(201).json({
        success: true,
        message: 'Tạo chi tiết đơn hàng thành công',
        data: orderDetail
      });
    } catch (error) {
      console.error('Error creating order detail:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Tạo nhiều chi tiết đơn hàng cùng lúc
  static async createMultipleOrderDetails(req, res) {
    try {
      const { orderDetails } = req.body;

      if (!orderDetails || !Array.isArray(orderDetails) || orderDetails.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp danh sách chi tiết đơn hàng'
        });
      }

      // Validate từng item
      for (const detail of orderDetails) {
        if (!detail.orderid || !detail.productid || !detail.quantity || !detail.unitprice) {
          return res.status(400).json({
            success: false,
            message: 'Mỗi chi tiết đơn hàng phải có đầy đủ: orderid, productid, quantity, unitprice'
          });
        }
      }

      const createdDetails = await OrderDetail.createMultiple(orderDetails);

      res.status(201).json({
        success: true,
        message: `Tạo ${createdDetails.length} chi tiết đơn hàng thành công`,
        data: createdDetails
      });
    } catch (error) {
      console.error('Error creating multiple order details:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo nhiều chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy tất cả chi tiết đơn hàng theo orderid
  static async getOrderDetailsByOrderId(req, res) {
    try {
      const { orderid } = req.params;

      const orderDetails = await OrderDetail.findByOrderId(orderid);

      if (!orderDetails || orderDetails.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy chi tiết đơn hàng'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy chi tiết đơn hàng thành công',
        data: orderDetails
      });
    } catch (error) {
      console.error('Error getting order details:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy chi tiết đơn hàng theo orderdetailid
  static async getOrderDetailById(req, res) {
    try {
      const { id } = req.params;

      const orderDetail = await OrderDetail.findById(id);

      if (!orderDetail) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy chi tiết đơn hàng'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy chi tiết đơn hàng thành công',
        data: orderDetail
      });
    } catch (error) {
      console.error('Error getting order detail:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy tất cả chi tiết đơn hàng
  static async getAllOrderDetails(req, res) {
    try {
      const orderDetails = await OrderDetail.findAll();

      res.status(200).json({
        success: true,
        message: 'Lấy tất cả chi tiết đơn hàng thành công',
        count: orderDetails.length,
        data: orderDetails
      });
    } catch (error) {
      console.error('Error getting all order details:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy tất cả chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Cập nhật chi tiết đơn hàng
  static async updateOrderDetail(req, res) {
    try {
      const { id } = req.params;
      const { quantity, unitprice } = req.body;

      // Kiểm tra xem chi tiết đơn hàng có tồn tại không
      const existingDetail = await OrderDetail.findById(id);
      if (!existingDetail) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy chi tiết đơn hàng'
        });
      }

      const updatedDetail = await OrderDetail.update(id, {
        quantity,
        unitprice
      });

      res.status(200).json({
        success: true,
        message: 'Cập nhật chi tiết đơn hàng thành công',
        data: updatedDetail
      });
    } catch (error) {
      console.error('Error updating order detail:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Xóa chi tiết đơn hàng
  static async deleteOrderDetail(req, res) {
    try {
      const { id } = req.params;

      // Kiểm tra xem chi tiết đơn hàng có tồn tại không
      const existingDetail = await OrderDetail.findById(id);
      if (!existingDetail) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy chi tiết đơn hàng'
        });
      }

      const deletedDetail = await OrderDetail.delete(id);

      res.status(200).json({
        success: true,
        message: 'Xóa chi tiết đơn hàng thành công',
        data: deletedDetail
      });
    } catch (error) {
      console.error('Error deleting order detail:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Xóa tất cả chi tiết của một đơn hàng
  static async deleteOrderDetailsByOrderId(req, res) {
    try {
      const { orderid } = req.params;

      const deletedDetails = await OrderDetail.deleteByOrderId(orderid);

      if (!deletedDetails || deletedDetails.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy chi tiết đơn hàng để xóa'
        });
      }

      res.status(200).json({
        success: true,
        message: `Xóa ${deletedDetails.length} chi tiết đơn hàng thành công`,
        data: deletedDetails
      });
    } catch (error) {
      console.error('Error deleting order details:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa chi tiết đơn hàng',
        error: error.message
      });
    }
  }

  // Tính tổng giá trị đơn hàng
  static async calculateOrderTotal(req, res) {
    try {
      const { orderid } = req.params;

      const total = await OrderDetail.calculateOrderTotal(orderid);

      res.status(200).json({
        success: true,
        message: 'Tính tổng giá trị đơn hàng thành công',
        data: total
      });
    } catch (error) {
      console.error('Error calculating order total:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tính tổng giá trị đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy sản phẩm bán chạy nhất
  static async getTopSellingProducts(req, res) {
    try {
      const { limit } = req.query;
      const topProducts = await OrderDetail.getTopSellingProducts(limit || 10);

      res.status(200).json({
        success: true,
        message: 'Lấy sản phẩm bán chạy nhất thành công',
        count: topProducts.length,
        data: topProducts
      });
    } catch (error) {
      console.error('Error getting top selling products:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy sản phẩm bán chạy nhất',
        error: error.message
      });
    }
  }
}

module.exports = OrderDetailController;