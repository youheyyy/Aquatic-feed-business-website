// api/categoryService.ts
import axios from 'axios';
import { Category, CategoryResponse, CreateCategoryDTO, UpdateCategoryDTO } from '../types/category';

const API_URL = 'http://localhost:5000/api/categories';

export const categoryService = {
  // Lấy tất cả danh mục
  getAllCategories: async (withProductCount: boolean = false): Promise<CategoryResponse> => {
    try {
      const response = await axios.get(API_URL, {
        params: { withProductCount: withProductCount.toString() }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể tải danh sách danh mục');
    }
  },

  // Lấy danh mục theo ID
  getCategoryById: async (id: number): Promise<CategoryResponse> => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể tải thông tin danh mục');
    }
  },

  // Tạo danh mục mới
  createCategory: async (categoryData: CreateCategoryDTO): Promise<CategoryResponse> => {
    try {
      const response = await axios.post(API_URL, categoryData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể tạo danh mục mới');
    }
  },

  // Cập nhật danh mục
  updateCategory: async (id: number, categoryData: UpdateCategoryDTO): Promise<CategoryResponse> => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, categoryData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể cập nhật danh mục');
    }
  },

  // Xóa danh mục
  deleteCategory: async (id: number): Promise<CategoryResponse> => {
    try {
      const response = await axios.delete(`${API_URL}/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể xóa danh mục');
    }
  },

  // Tìm kiếm danh mục
  searchCategories: async (searchTerm: string): Promise<CategoryResponse> => {
    try {
      const response = await axios.get(`${API_URL}/search`, {
        params: { q: searchTerm }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Không thể tìm kiếm danh mục');
    }
  }
};