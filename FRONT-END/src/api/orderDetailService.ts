import axios from 'axios';
import {
    OrderDetail,
    CreateOrderDetailRequest,
    CreateMultipleOrderDetailsRequest,
    UpdateOrderDetailRequest,
    OrderTotalResponse,
    TopSellingProduct,
    ApiResponse
} from '../types/orderDetail';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const orderDetailApi = axios.create({
    baseURL: `${API_BASE_URL}/orderdetails`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor để thêm token nếu cần
orderDetailApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const orderDetailService = {
    // Tạo chi tiết đơn hàng mới
    createOrderDetail: async (orderDetailData: CreateOrderDetailRequest): Promise<ApiResponse<OrderDetail>> => {
        const response = await orderDetailApi.post('/', orderDetailData);
        return response.data;
    },

    // Tạo nhiều chi tiết đơn hàng cùng lúc
    createMultipleOrderDetails: async (data: CreateMultipleOrderDetailsRequest): Promise<ApiResponse<OrderDetail[]>> => {
        const response = await orderDetailApi.post('/multiple', data);
        return response.data;
    },

    // Lấy tất cả chi tiết đơn hàng
    getAllOrderDetails: async (): Promise<ApiResponse<OrderDetail[]>> => {
        const response = await orderDetailApi.get('/');
        return response.data;
    },

    // Lấy chi tiết đơn hàng theo ID
    getOrderDetailById: async (id: number): Promise<ApiResponse<OrderDetail>> => {
        const response = await orderDetailApi.get(`/${id}`);
        return response.data;
    },

    // Lấy tất cả chi tiết đơn hàng theo orderid
    getOrderDetailsByOrderId: async (orderId: number): Promise<ApiResponse<OrderDetail[]>> => {
        const response = await orderDetailApi.get(`/order/${orderId}`);
        return response.data;
    },

    // Cập nhật chi tiết đơn hàng
    updateOrderDetail: async (id: number, updateData: UpdateOrderDetailRequest): Promise<ApiResponse<OrderDetail>> => {
        const response = await orderDetailApi.put(`/${id}`, updateData);
        return response.data;
    },

    // Xóa chi tiết đơn hàng
    deleteOrderDetail: async (id: number): Promise<ApiResponse<OrderDetail>> => {
        const response = await orderDetailApi.delete(`/${id}`);
        return response.data;
    },

    // Xóa tất cả chi tiết của một đơn hàng
    deleteOrderDetailsByOrderId: async (orderId: number): Promise<ApiResponse<OrderDetail[]>> => {
        const response = await orderDetailApi.delete(`/order/${orderId}`);
        return response.data;
    },

    // Tính tổng giá trị đơn hàng
    calculateOrderTotal: async (orderId: number): Promise<ApiResponse<OrderTotalResponse>> => {
        const response = await orderDetailApi.get(`/order/${orderId}/total`);
        return response.data;
    },

    // Lấy sản phẩm bán chạy nhất
    getTopSellingProducts: async (limit?: number): Promise<ApiResponse<TopSellingProduct[]>> => {
        const response = await orderDetailApi.get('/statistics/top-selling', {
            params: { limit }
        });
        return response.data;
    },
};

export default orderDetailService;
