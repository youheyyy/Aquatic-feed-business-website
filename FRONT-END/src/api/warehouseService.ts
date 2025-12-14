// api/warehouseService.ts
import axios from 'axios';
import {
    WarehouseResponse,
    SingleWarehouseResponse,
    CreateWarehouseData,
    UpdateWarehouseData,
} from '../types/warehouse';

const API_BASE_URL = 'http://localhost:5000/api';
const warehouseAPI = axios.create({
    baseURL: `${API_BASE_URL}/warehouses`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const warehouseService = {
    // Lấy tất cả kho
    getAllWarehouses: async (): Promise<WarehouseResponse> => {
        const response = await warehouseAPI.get('/');
        return response.data;
    },

    // Lấy kho theo ID
    getWarehouseById: async (id: number): Promise<SingleWarehouseResponse> => {
        const response = await warehouseAPI.get(`/${id}`);
        return response.data;
    },

    // Lấy kho theo người quản lý
    getWarehousesByManager: async (managerId: number): Promise<WarehouseResponse> => {
        const response = await warehouseAPI.get(`/manager/${managerId}`);
        return response.data;
    },

    // Tìm kiếm kho
    searchWarehouses: async (keyword: string): Promise<WarehouseResponse> => {
        const response = await warehouseAPI.get('/search', {
            params: { keyword },
        });
        return response.data;
    },

    // Tạo kho mới
    createWarehouse: async (warehouseData: CreateWarehouseData): Promise<SingleWarehouseResponse> => {
        const response = await warehouseAPI.post('/', warehouseData);
        return response.data;
    },

    // Cập nhật kho
    updateWarehouse: async (
        id: number,
        warehouseData: UpdateWarehouseData
    ): Promise<SingleWarehouseResponse> => {
        const response = await warehouseAPI.put(`/${id}`, warehouseData);
        return response.data;
    },

    // Xóa kho (soft delete)
    deleteWarehouse: async (id: number): Promise<{ success: boolean; message: string }> => {
        const response = await warehouseAPI.delete(`/${id}`);
        return response.data;
    },
};

export default warehouseService;
