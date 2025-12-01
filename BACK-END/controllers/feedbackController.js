const feedbackModel = require('../models/Feedback');

const feedbackController = {
  // Lấy tất cả feedback
  getAllFeedbacks: async (req, res) => {
    try {
      const feedbacks = await feedbackModel.getAll();
      res.status(200).json({
        success: true,
        message: 'Lấy danh sách feedback thành công',
        data: feedbacks
      });
    } catch (error) {
      console.error('Error in getAllFeedbacks:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách feedback',
        error: error.message
      });
    }
  },

  // Lấy feedback theo ID
  getFeedbackById: async (req, res) => {
    try {
      const { id } = req.params;
      const feedback = await feedbackModel.getById(id);

      if (!feedback) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy feedback'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Lấy thông tin feedback thành công',
        data: feedback
      });
    } catch (error) {
      console.error('Error in getFeedbackById:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin feedback',
        error: error.message
      });
    }
  },

  // Lấy feedback theo customer
  getFeedbacksByCustomer: async (req, res) => {
    try {
      const { customerId } = req.params;
      const feedbacks = await feedbackModel.getByCustomerId(customerId);

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách feedback của khách hàng thành công',
        data: feedbacks
      });
    } catch (error) {
      console.error('Error in getFeedbacksByCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy feedback của khách hàng',
        error: error.message
      });
    }
  },

  // Lấy feedback theo product
  getFeedbacksByProduct: async (req, res) => {
    try {
      const { productId } = req.params;
      const feedbacks = await feedbackModel.getByProductId(productId);
      const ratingStats = await feedbackModel.getAverageRating(productId);

      res.status(200).json({
        success: true,
        message: 'Lấy danh sách feedback của sản phẩm thành công',
        data: {
          feedbacks,
          statistics: {
            average_rating: parseFloat(ratingStats.average_rating) || 0,
            total_reviews: parseInt(ratingStats.total_reviews) || 0
          }
        }
      });
    } catch (error) {
      console.error('Error in getFeedbacksByProduct:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy feedback của sản phẩm',
        error: error.message
      });
    }
  },

  // Tạo feedback mới
  createFeedback: async (req, res) => {
    try {
      const { customerid, productid, rating, comment } = req.body;

      // Validation
      if (!customerid || !productid || !rating) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp đầy đủ thông tin: customerid, productid, rating'
        });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating phải từ 1 đến 5'
        });
      }

      // Kiểm tra xem customer đã feedback cho product này chưa
      const existingFeedback = await feedbackModel.checkExistingFeedback(customerid, productid);
      if (existingFeedback) {
        return res.status(400).json({
          success: false,
          message: 'Bạn đã đánh giá sản phẩm này rồi. Vui lòng cập nhật đánh giá thay vì tạo mới.',
          feedbackId: existingFeedback.feedbackid
        });
      }

      const newFeedback = await feedbackModel.create({
        customerid,
        productid,
        rating,
        comment
      });

      res.status(201).json({
        success: true,
        message: 'Tạo feedback thành công',
        data: newFeedback
      });
    } catch (error) {
      console.error('Error in createFeedback:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi tạo feedback',
        error: error.message
      });
    }
  },

  // Cập nhật feedback
  updateFeedback: async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;

      // Kiểm tra feedback có tồn tại không
      const exists = await feedbackModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy feedback'
        });
      }

      // Validation
      if (rating && (rating < 1 || rating > 5)) {
        return res.status(400).json({
          success: false,
          message: 'Rating phải từ 1 đến 5'
        });
      }

      const updatedFeedback = await feedbackModel.update(id, {
        rating,
        comment
      });

      res.status(200).json({
        success: true,
        message: 'Cập nhật feedback thành công',
        data: updatedFeedback
      });
    } catch (error) {
      console.error('Error in updateFeedback:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi cập nhật feedback',
        error: error.message
      });
    }
  },

  // Xóa feedback
  deleteFeedback: async (req, res) => {
    try {
      const { id } = req.params;

      // Kiểm tra feedback có tồn tại không
      const exists = await feedbackModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy feedback'
        });
      }

      await feedbackModel.delete(id);

      res.status(200).json({
        success: true,
        message: 'Xóa feedback thành công'
      });
    } catch (error) {
      console.error('Error in deleteFeedback:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xóa feedback',
        error: error.message
      });
    }
  },

  // Lấy thống kê rating của sản phẩm
  getProductRatingStats: async (req, res) => {
    try {
      const { productId } = req.params;
      const stats = await feedbackModel.getAverageRating(productId);

      res.status(200).json({
        success: true,
        message: 'Lấy thống kê rating thành công',
        data: {
          average_rating: parseFloat(stats.average_rating) || 0,
          total_reviews: parseInt(stats.total_reviews) || 0
        }
      });
    } catch (error) {
      console.error('Error in getProductRatingStats:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thống kê rating',
        error: error.message
      });
    }
  }
};

module.exports = feedbackController;