// src/api/customerService.ts
import axios from 'axios';
import { 
  Customer, 
  CustomerOrder, 
  CustomerStatistics,
  CustomerStatisticsResponse,
  ApiResponse,
  CreateCustomerDto,
  UpdateCustomerDto
} from '../types/customer';

const API_URL = 'http://localhost:5000/api/customers'; // Thay đổi URL theo config của bạn

export const customerService = {
  // Lấy tất cả khách hàng
  getAllCustomers: async (): Promise<ApiResponse<Customer[]>> => {
    const response = await axios.get(`${API_URL}`);
    return response.data;
  },

  // Lấy khách hàng theo ID
  getCustomerById: async (id: number): Promise<ApiResponse<Customer>> => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  },

  // Lấy khách hàng theo UserID
  getCustomerByUserId: async (userId: number): Promise<ApiResponse<Customer>> => {
    const response = await axios.get(`${API_URL}/user/${userId}`);
    return response.data;
  },

  // Tạo khách hàng mới
  createCustomer: async (customerData: CreateCustomerDto): Promise<ApiResponse<Customer>> => {
    const response = await axios.post(`${API_URL}`, customerData);
    return response.data;
  },

  // Cập nhật khách hàng
  updateCustomer: async (id: number, customerData: UpdateCustomerDto): Promise<ApiResponse<Customer>> => {
    const response = await axios.put(`${API_URL}/${id}`, customerData);
    return response.data;
  },

  // Xóa khách hàng
  deleteCustomer: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  // Tìm kiếm khách hàng
  searchCustomers: async (searchTerm: string): Promise<ApiResponse<Customer[]>> => {
    const response = await axios.get(`${API_URL}/search?q=${searchTerm}`);
    return response.data;
  },

  // Lấy đơn hàng của khách hàng
  getCustomerOrders: async (id: number): Promise<ApiResponse<CustomerOrder[]>> => {
    const response = await axios.get(`${API_URL}/${id}/orders`);
    return response.data;
  },

  // Lấy thống kê khách hàng
  getCustomerStatistics: async (id: number): Promise<ApiResponse<CustomerStatisticsResponse>> => {
    const response = await axios.get(`${API_URL}/${id}/statistics`);
    return response.data;
  }
};

// Export types để dùng ở các component
export type { Customer, CustomerOrder, CustomerStatistics };