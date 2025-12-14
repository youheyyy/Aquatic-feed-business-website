// api/warehouseInventoryService.ts
import axios from 'axios';
import {
    WarehouseInventoryResponse,
    UpdateQuantityData,
    WarehouseStatsResponse,
    ProductTotalStockResponse,
    SingleWarehouseInventoryResponse,
} from '../types/warehouseInventory';

const API_BASE_URL = 'http://localhost:5000/api';
const warehouseInventoryAPI = axios.create({
    baseURL: `${API_BASE_URL}/warehouse-inventory`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const warehouseInventoryService = {
    // Lấy tất cả tồn kho
    getAllInventory: async (): Promise<WarehouseInventoryResponse> => {
        const response = await warehouseInventoryAPI.get('/');
        return response.data;
    },

    // Lấy tồn kho theo kho
    getInventoryByWarehouse: async (warehouseId: number): Promise<WarehouseInventoryResponse> => {
        const response = await warehouseInventoryAPI.get(`/warehouse/${warehouseId}`);
        return response.data;
    },

    // Lấy tồn kho theo sản phẩm
    getInventoryByProduct: async (productId: number): Promise<WarehouseInventoryResponse> => {
        const response = await warehouseInventoryAPI.get(`/product/${productId}`);
        return response.data;
    },

    // Lấy sản phẩm sắp hết hàng
    getLowStockProducts: async (threshold: number = 10): Promise<WarehouseInventoryResponse> => {
        const response = await warehouseInventoryAPI.get('/low-stock', {
            params: { threshold },
        });
        return response.data;
    },

    // Cập nhật số lượng tồn kho
    updateInventoryQuantity: async (
        warehouseId: number,
        productId: number,
        quantityData: UpdateQuantityData
    ): Promise<SingleWarehouseInventoryResponse> => {
        const response = await warehouseInventoryAPI.put(
            `/${warehouseId}/${productId}`,
            quantityData
        );
        return response.data;
    },

    // Lấy tổng tồn kho của sản phẩm
    getProductTotalStock: async (productId: number): Promise<ProductTotalStockResponse> => {
        const response = await warehouseInventoryAPI.get(`/product/${productId}/total`);
        return response.data;
    },

    // Lấy thống kê kho
    getWarehouseStats: async (warehouseId: number): Promise<WarehouseStatsResponse> => {
        const response = await warehouseInventoryAPI.get(`/warehouse/${warehouseId}/stats`);
        return response.data;
    },
};

export default warehouseInventoryService;
