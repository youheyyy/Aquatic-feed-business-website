// src/api/feedbackService.ts

import axios from 'axios';
import { CreateFeedbackData, UpdateFeedbackData, FeedbackResponse } from '../types/feedback';

const API_URL = 'http://localhost:5000/api/feedbacks'; // Thay đổi URL theo backend của bạn

export const feedbackService = {
  // Lấy tất cả feedback
  getAllFeedbacks: async () => {
    const response = await axios.get<FeedbackResponse>(API_URL);
    return response.data;
  },

  // Lấy feedback theo ID
  getFeedbackById: async (id: number) => {
    const response = await axios.get<FeedbackResponse>(`${API_URL}/${id}`);
    return response.data;
  },

  // Lấy feedback theo customer
  getFeedbacksByCustomer: async (customerId: number) => {
    const response = await axios.get<FeedbackResponse>(`${API_URL}/customer/${customerId}`);
    return response.data;
  },

  // Lấy feedback theo product
  getFeedbacksByProduct: async (productId: number) => {
    const response = await axios.get<FeedbackResponse>(`${API_URL}/product/${productId}`);
    return response.data;
  },

  // Lấy thống kê rating của product
  getProductRatingStats: async (productId: number) => {
    const response = await axios.get<FeedbackResponse>(`${API_URL}/product/${productId}/stats`);
    return response.data;
  },

  // Tạo feedback mới
  createFeedback: async (data: CreateFeedbackData) => {
    const response = await axios.post<FeedbackResponse>(API_URL, data);
    return response.data;
  },

  // Cập nhật feedback
  updateFeedback: async (id: number, data: UpdateFeedbackData) => {
    const response = await axios.put<FeedbackResponse>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Xóa feedback
  deleteFeedback: async (id: number) => {
    const response = await axios.delete<FeedbackResponse>(`${API_URL}/${id}`);
    return response.data;
  }
};