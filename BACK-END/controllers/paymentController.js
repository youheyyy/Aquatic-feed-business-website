const Payment = require('../models/Payment');

// Tạo payment mới
exports.createPayment = async (req, res) => {
  try {
    const { orderid, method, amount, paymentdate } = req.body;

    // Validate dữ liệu
    if (!orderid || !method || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ thông tin: orderid, method, amount'
      });
    }

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Số tiền thanh toán phải lớn hơn 0'
      });
    }

    const payment = await Payment.create({
      orderid,
      method,
      amount,
      paymentdate
    });

    res.status(201).json({
      success: true,
      message: 'Tạo payment thành công',
      data: payment
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo payment',
      error: error.message
    });
  }
};

// Lấy tất cả payments
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.getAll();

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    console.error('Error getting payments:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách payments',
      error: error.message
    });
  }
};

// Lấy payment theo ID
exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.getById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy payment'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Error getting payment:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin payment',
      error: error.message
    });
  }
};

// Lấy payments theo OrderID
exports.getPaymentsByOrderId = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payments = await Payment.getByOrderId(orderId);

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    console.error('Error getting payments by order:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách payments theo đơn hàng',
      error: error.message
    });
  }
};

// Lấy payments theo phương thức
exports.getPaymentsByMethod = async (req, res) => {
  try {
    const { method } = req.params;
    const payments = await Payment.getByMethod(method);

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    console.error('Error getting payments by method:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách payments theo phương thức',
      error: error.message
    });
  }
};

// Cập nhật payment
exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { method, amount, paymentdate } = req.body;

    // Kiểm tra payment tồn tại
    const existingPayment = await Payment.getById(id);
    if (!existingPayment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy payment'
      });
    }

    // Validate amount nếu có
    if (amount && amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Số tiền thanh toán phải lớn hơn 0'
      });
    }

    const payment = await Payment.update(id, {
      method,
      amount,
      paymentdate
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật payment thành công',
      data: payment
    });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật payment',
      error: error.message
    });
  }
};

// Xóa payment
exports.deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra payment tồn tại
    const existingPayment = await Payment.getById(id);
    if (!existingPayment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy payment'
      });
    }

    await Payment.delete(id);

    res.status(200).json({
      success: true,
      message: 'Xóa payment thành công'
    });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa payment',
      error: error.message
    });
  }
};

// Thống kê doanh thu theo phương thức
exports.getRevenueByMethod = async (req, res) => {
  try {
    const stats = await Payment.getRevenueByMethod();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting revenue stats:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê doanh thu',
      error: error.message
    });
  }
};

// Thống kê doanh thu theo thời gian
exports.getRevenueByDate = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp startDate và endDate'
      });
    }

    const stats = await Payment.getRevenueByDate(startDate, endDate);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting revenue by date:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê doanh thu theo ngày',
      error: error.message
    });
  }
};

// Tổng doanh thu
exports.getTotalRevenue = async (req, res) => {
  try {
    const revenue = await Payment.getTotalRevenue();

    res.status(200).json({
      success: true,
      data: revenue
    });
  } catch (error) {
    console.error('Error getting total revenue:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tổng doanh thu',
      error: error.message
    });
  }
};