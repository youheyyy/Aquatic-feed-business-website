import axios from 'axios';
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  UpdateOrderStatusRequest,
  OrderStats,
  RevenueByMonth,
  OrderQueryParams,
  SearchOrderParams,
  ApiResponse
} from '../types/order';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const orderApi = axios.create({
  baseURL: `${API_BASE_URL}/order`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor để thêm token nếu cần
orderApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const orderService = {
  // Lấy tất cả đơn hàng
  getAllOrders: async (params?: OrderQueryParams): Promise<ApiResponse<Order[]>> => {
    const response = await orderApi.get('/', { params });
    return response.data;
  },

  // Lấy đơn hàng theo ID
  getOrderById: async (id: number): Promise<ApiResponse<Order>> => {
    const response = await orderApi.get(`/${id}`);
    return response.data;
  },

  // Lấy đơn hàng theo khách hàng
  getOrdersByCustomer: async (customerId: number): Promise<ApiResponse<Order[]>> => {
    const response = await orderApi.get(`/customer/${customerId}`);
    return response.data;
  },

  // Tạo đơn hàng mới
  createOrder: async (orderData: CreateOrderRequest): Promise<ApiResponse<Order>> => {
    const response = await orderApi.post('/', orderData);
    return response.data;
  },

  // Cập nhật đơn hàng
  updateOrder: async (id: number, orderData: UpdateOrderRequest): Promise<ApiResponse<Order>> => {
    const response = await orderApi.put(`/${id}`, orderData);
    return response.data;
  },

  // Cập nhật trạng thái đơn hàng
  updateOrderStatus: async (
    id: number, 
    statusData: UpdateOrderStatusRequest
  ): Promise<ApiResponse<Order>> => {
    const response = await orderApi.patch(`/${id}/status`, statusData);
    return response.data;
  },

  // Xóa đơn hàng
  deleteOrder: async (id: number): Promise<ApiResponse<Order>> => {
    const response = await orderApi.delete(`/${id}`);
    return response.data;
  },

  // Tìm kiếm đơn hàng
  searchOrders: async (params: SearchOrderParams): Promise<ApiResponse<Order[]>> => {
    const response = await orderApi.get('/search', { params });
    return response.data;
  },

  // Thống kê đơn hàng theo trạng thái
  getOrderStats: async (): Promise<ApiResponse<OrderStats[]>> => {
    const response = await orderApi.get('/stats');
    return response.data;
  },

  // Thống kê doanh thu theo tháng
  getRevenueByMonth: async (year?: number): Promise<ApiResponse<RevenueByMonth[]>> => {
    const response = await orderApi.get('/revenue', {
      params: { year: year || new Date().getFullYear() }
    });
    return response.data;
  },
};

export default orderService;