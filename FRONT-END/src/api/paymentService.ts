// src/api/paymentService.ts
import axios from 'axios';
import { CreatePaymentData, UpdatePaymentData } from '../types/payment';

const API_URL = 'http://localhost:5000/api/payments'; // Thay đổi URL theo backend của bạn

export const paymentService = {
  // CRUD operations
  createPayment: (data: CreatePaymentData) => {
    return axios.post(API_URL, data);
  },

  getAllPayments: () => {
    return axios.get(API_URL);
  },

  getPaymentById: (id: number) => {
    return axios.get(`${API_URL}/${id}`);
  },

  updatePayment: (id: number, data: UpdatePaymentData) => {
    return axios.put(`${API_URL}/${id}`, data);
  },

  deletePayment: (id: number) => {
    return axios.delete(`${API_URL}/${id}`);
  },

  // Query operations
  getPaymentsByOrderId: (orderId: number) => {
    return axios.get(`${API_URL}/order/${orderId}`);
  },

  getPaymentsByMethod: (method: string) => {
    return axios.get(`${API_URL}/method/${method}`);
  },

  // Statistics operations
  getRevenueByMethod: () => {
    return axios.get(`${API_URL}/stats/revenue-by-method`);
  },

  getRevenueByDate: (startDate: string, endDate: string) => {
    return axios.get(`${API_URL}/stats/revenue-by-date`, {
      params: { startDate, endDate }
    });
  },

  getTotalRevenue: () => {
    return axios.get(`${API_URL}/stats/total-revenue`);
  }
};