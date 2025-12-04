// src/api/supplierService.ts
import { Supplier, SupplierFormData, ApiResponse } from '../types/supplier';

const API_URL = 'http://localhost:5000/api/suppliers'; // Thay đổi URL theo backend của bạn

export const supplierService = {
  // Lấy tất cả nhà cung cấp
  getAll: async (): Promise<Supplier[]> => {
    const response = await fetch(API_URL);
    const data: ApiResponse<Supplier[]> = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data || [];
  },

  // Lấy nhà cung cấp theo ID
  getById: async (id: number): Promise<Supplier> => {
    const response = await fetch(`${API_URL}/${id}`);
    const data: ApiResponse<Supplier> = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data!;
  },

  // Tạo nhà cung cấp mới
  create: async (supplierData: SupplierFormData): Promise<Supplier> => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supplierData)
    });
    const data: ApiResponse<Supplier> = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data!;
  },

  // Cập nhật nhà cung cấp
  update: async (id: number, supplierData: SupplierFormData): Promise<Supplier> => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supplierData)
    });
    const data: ApiResponse<Supplier> = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data!;
  },

  // Xóa nhà cung cấp
  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    const data: ApiResponse<void> = await response.json();
    if (!data.success) throw new Error(data.message);
  },

  // Tìm kiếm nhà cung cấp
  search: async (keyword: string): Promise<Supplier[]> => {
    const response = await fetch(`${API_URL}/search?keyword=${encodeURIComponent(keyword)}`);
    const data: ApiResponse<Supplier[]> = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data || [];
  }
};