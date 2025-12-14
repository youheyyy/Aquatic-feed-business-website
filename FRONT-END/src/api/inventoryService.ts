// api/inventoryService.ts
import axios from 'axios';
import {
    InventoryTransactionResponse,
    SingleInventoryTransactionResponse,
    CreateInventoryTransactionData,
    ProductStockResponse,
    InventoryReportResponse,
    InventoryTransactionType,
} from '../types/inventory';

const API_BASE_URL = 'http://localhost:5000/api';
const inventoryAPI = axios.create({
    baseURL: `${API_BASE_URL}/inventory`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const inventoryService = {
    // Lấy tất cả giao dịch kho
    getAllTransactions: async (): Promise<InventoryTransactionResponse> => {
        const response = await inventoryAPI.get('/');
        return response.data;
    },

    // Lấy giao dịch theo ID
    getTransactionById: async (id: number): Promise<SingleInventoryTransactionResponse> => {
        const response = await inventoryAPI.get(`/${id}`);
        return response.data;
    },

    // Lấy giao dịch theo sản phẩm
    getTransactionsByProduct: async (productId: number): Promise<InventoryTransactionResponse> => {
        const response = await inventoryAPI.get(`/product/${productId}`);
        return response.data;
    },

    // Lấy giao dịch theo loại
    getTransactionsByType: async (
        type: InventoryTransactionType
    ): Promise<InventoryTransactionResponse> => {
        const response = await inventoryAPI.get(`/type/${type}`);
        return response.data;
    },

    // Lấy giao dịch theo khoảng thời gian
    getTransactionsByDateRange: async (
        startDate: string,
        endDate: string
    ): Promise<InventoryTransactionResponse> => {
        const response = await inventoryAPI.get('/date-range', {
            params: { startDate, endDate },
        });
        return response.data;
    },

    // Tạo giao dịch mới (nhập/xuất/điều chỉnh kho)
    createTransaction: async (
        transactionData: CreateInventoryTransactionData
    ): Promise<SingleInventoryTransactionResponse> => {
        const response = await inventoryAPI.post('/', transactionData);
        return response.data;
    },

    // Xóa giao dịch (soft delete)
    deleteTransaction: async (id: number): Promise<{ success: boolean; message: string }> => {
        const response = await inventoryAPI.delete(`/${id}`);
        return response.data;
    },

    // Lấy tồn kho hiện tại của sản phẩm
    getProductCurrentStock: async (productId: number): Promise<ProductStockResponse> => {
        const response = await inventoryAPI.get(`/product/${productId}/stock`);
        return response.data;
    },

    // Lấy báo cáo nhập xuất kho
    getInventoryReport: async (
        startDate: string,
        endDate: string
    ): Promise<InventoryReportResponse> => {
        const response = await inventoryAPI.get('/report', {
            params: { startDate, endDate },
        });
        return response.data;
    },
};

export default inventoryService;
