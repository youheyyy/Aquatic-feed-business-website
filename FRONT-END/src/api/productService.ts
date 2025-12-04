// api/productService.ts
import axios from 'axios';
import { ProductResponse, SingleProductResponse, Product, ProductStatistics } from '../types/product';

const API_BASE_URL = 'http://localhost:5000/api'; 
const productAPI = axios.create({
  baseURL: `${API_BASE_URL}/products`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productService = {
  // Lấy tất cả sản phẩm với phân trang và tìm kiếm
  getAllProducts: async (page = 1, limit = 10, search = ''): Promise<ProductResponse> => {
    const response = await productAPI.get('/', {
      params: { page, limit, search }
    });
    return response.data;
  },

  // Lấy sản phẩm theo ID
  getProductById: async (id: number): Promise<SingleProductResponse> => {
    const response = await productAPI.get(`/${id}`);
    return response.data;
  },

  // Lấy sản phẩm theo category
  getProductsByCategory: async (categoryId: number, page = 1, limit = 10): Promise<ProductResponse> => {
    const response = await productAPI.get(`/category/${categoryId}`, {
      params: { page, limit }
    });
    return response.data;
  },

  // Lấy sản phẩm theo supplier
  getProductsBySupplier: async (supplierId: number) => {
    const response = await productAPI.get(`/supplier/${supplierId}`);
    return response.data;
  },

  // Lấy sản phẩm sắp hết hạn
  getExpiringSoon: async (days = 30) => {
    const response = await productAPI.get('/expiring-soon', {
      params: { days }
    });
    return response.data;
  },

  // Lấy sản phẩm sắp hết hàng
  getLowStock: async (threshold = 10) => {
    const response = await productAPI.get('/low-stock', {
      params: { threshold }
    });
    return response.data;
  },

  // Lấy thống kê sản phẩm
  getStatistics: async (): Promise<{ success: boolean; message: string; data: ProductStatistics }> => {
    const response = await productAPI.get('/statistics');
    return response.data;
  },

  // Tạo sản phẩm mới
  createProduct: async (productData: Partial<Product>) => {
    const response = await productAPI.post('/', productData);
    return response.data;
  },

  // Cập nhật sản phẩm
  updateProduct: async (id: number, productData: Partial<Product>) => {
    const response = await productAPI.put(`/${id}`, productData);
    return response.data;
  },

  // Xóa sản phẩm
  deleteProduct: async (id: number) => {
    const response = await productAPI.delete(`/${id}`);
    return response.data;
  },
};

export default productService;