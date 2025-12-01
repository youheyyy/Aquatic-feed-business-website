// controllers/orderController.js
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const db = require('../config/database');

// Store payment methods temporarily (in-memory)
const orderPaymentMethods = new Map();

class OrderController {
  // Tạo đơn hàng mới với chi tiết sản phẩm
  static async createOrder(req, res) {
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      const { customerid, orderdate, status, paymentMethod, orderDetails } = req.body;

      // Validation
      if (!customerid || !orderDetails || orderDetails.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Thiếu thông tin khách hàng hoặc sản phẩm'
        });
      }

      // Tính tổng tiền
      let totalAmount = 0;
      for (const item of orderDetails) {
        totalAmount += item.quantity * item.unitprice;
      }

      // Tạo đơn hàng
      const orderQuery = `
        INSERT INTO orders (customerid, orderdate, totalamount, status)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      const orderResult = await client.query(orderQuery, [
        customerid,
        orderdate || new Date(),
        totalAmount,
        status || 'Pending'
      ]);
      const order = orderResult.rows[0];

      // Store payment method for this order
      if (paymentMethod) {
        orderPaymentMethods.set(order.orderid, paymentMethod);
      }

      // Thêm chi tiết đơn hàng
      for (const item of orderDetails) {
        const detailQuery = `
          INSERT INTO orderdetails (orderid, productid, quantity, unitprice)
          VALUES ($1, $2, $3, $4)
        `;
        await client.query(detailQuery, [
          order.orderid,
          item.productid,
          item.quantity,
          item.unitprice
        ]);

        // Cập nhật tồn kho (nếu có bảng stocks)
        const stockQuery = `
          UPDATE stocks 
          SET quantity = quantity - $1
          WHERE productid = $2
        `;
        await client.query(stockQuery, [item.quantity, item.productid]);
      }

      await client.query('COMMIT');

      // Lấy lại thông tin đầy đủ của đơn hàng
      const fullOrder = await Order.findById(order.orderid);

      res.status(201).json({
        success: true,
        message: 'Tạo đơn hàng thành công',
        data: fullOrder
      });

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating order:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo đơn hàng',
        error: error.message
      });
    } finally {
      client.release();
    }
  }

  // Lấy tất cả đơn hàng
  static async getAllOrders(req, res) {
    try {
      const { limit = 100, offset = 0, status } = req.query;

      let orders;
      if (status) {
        orders = await Order.search('', status);
      } else {
        orders = await Order.findAll(parseInt(limit), parseInt(offset));
      }

      res.json({
        success: true,
        count: orders.length,
        data: orders
      });
    } catch (error) {
      console.error('Error fetching orders:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy đơn hàng theo ID
  static async getOrderById(req, res) {
    try {
      const { id } = req.params;
      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đơn hàng'
        });
      }

      res.json({
        success: true,
        data: order
      });
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin đơn hàng',
        error: error.message
      });
    }
  }

  // Lấy đơn hàng theo khách hàng
  static async getOrdersByCustomer(req, res) {
    try {
      const { customerId } = req.params;
      const orders = await Order.findByCustomer(customerId);

      res.json({
        success: true,
        count: orders.length,
        data: orders
      });
    } catch (error) {
      console.error('Error fetching customer orders:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy đơn hàng của khách hàng',
        error: error.message
      });
    }
  }

  // Cập nhật đơn hàng
  static async updateOrder(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Kiểm tra đơn hàng tồn tại
      const existingOrder = await Order.findById(id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đơn hàng'
        });
      }

      const updatedOrder = await Order.update(id, updateData);

      res.json({
        success: true,
        message: 'Cập nhật đơn hàng thành công',
        data: updatedOrder
      });
    } catch (error) {
      console.error('Error updating order:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật đơn hàng',
        error: error.message
      });
    }
  }

  // Cập nhật trạng thái đơn hàng
  static async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Thiếu thông tin trạng thái'
        });
      }

      const validStatuses = ['Pending', 'Processing', 'Shipping', 'Completed', 'Cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Trạng thái không hợp lệ',
          validStatuses
        });
      }

      const updatedOrder = await Order.updateStatus(id, status);

      if (!updatedOrder) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đơn hàng'
        });
      }

      // Tự động tạo payment khi đơn hàng hoàn thành
      if (status === 'Completed') {
        try {
          // Kiểm tra xem payment đã tồn tại chưa
          const existingPayments = await Payment.getByOrderId(id);

          if (existingPayments.length === 0) {
            // Get stored payment method or use default
            const storedPaymentMethod = orderPaymentMethods.get(parseInt(id));
            let paymentMethodName = 'Cash'; // Default

            // Map payment method codes to display names
            if (storedPaymentMethod) {
              const methodMap = {
                'cod': 'Cash',
                'bank': 'Bank Transfer',
                'credit-card': 'Credit Card'
              };
              paymentMethodName = methodMap[storedPaymentMethod] || storedPaymentMethod;
            }

            // Tạo payment mới
            await Payment.create({
              orderid: id,
              method: paymentMethodName,
              amount: updatedOrder.totalamount,
              paymentdate: new Date()
            });

            console.log(`Payment automatically created for order ${id} with method: ${paymentMethodName}`);

            // Clean up stored payment method
            orderPaymentMethods.delete(parseInt(id));
          }
        } catch (paymentError) {
          console.error('Error creating payment:', paymentError);
          // Không throw error để không ảnh hưởng đến việc cập nhật status
        }
      }

      res.json({
        success: true,
        message: 'Cập nhật trạng thái thành công',
        data: updatedOrder
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật trạng thái',
        error: error.message
      });
    }
  }

  // Xóa đơn hàng
  static async deleteOrder(req, res) {
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      const { id } = req.params;

      // Xóa chi tiết đơn hàng trước
      await client.query('DELETE FROM orderdetails WHERE orderid = $1', [id]);

      // Xóa đơn hàng
      const result = await client.query('DELETE FROM orders WHERE orderid = $1 RETURNING *', [id]);

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đơn hàng'
        });
      }

      // Clean up stored payment method
      orderPaymentMethods.delete(parseInt(id));

      await client.query('COMMIT');

      res.json({
        success: true,
        message: 'Xóa đơn hàng thành công',
        data: result.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error deleting order:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa đơn hàng',
        error: error.message
      });
    } finally {
      client.release();
    }
  }

  // Thống kê đơn hàng
  static async getOrderStats(req, res) {
    try {
      const stats = await Order.getStatsByStatus();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching order stats:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thống kê',
        error: error.message
      });
    }
  }

  // Thống kê doanh thu theo tháng
  static async getRevenueByMonth(req, res) {
    try {
      const { year = new Date().getFullYear() } = req.query;
      const revenue = await Order.getRevenueByMonth(year);

      res.json({
        success: true,
        year: parseInt(year),
        data: revenue
      });
    } catch (error) {
      console.error('Error fetching revenue:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy doanh thu',
        error: error.message
      });
    }
  }

  // Tìm kiếm đơn hàng
  static async searchOrders(req, res) {
    try {
      const { q, status } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Thiếu từ khóa tìm kiếm'
        });
      }

      const orders = await Order.search(q, status);

      res.json({
        success: true,
        count: orders.length,
        data: orders
      });
    } catch (error) {
      console.error('Error searching orders:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tìm kiếm đơn hàng',
        error: error.message
      });
    }
  }
}

module.exports = OrderController;