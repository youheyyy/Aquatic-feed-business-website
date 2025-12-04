// src/api/imageService.ts
import axios from 'axios';
import {
  Image,
  CreateImageDto,
  UpdateImageDto,
  SetMainImageDto,
  ImageResponse,
  ImagesResponse,
  DeleteImageResponse
} from '../types/image';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with token interceptor
const api = axios.create({
  baseURL: API_URL,
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

class ImageService {
  // Lấy tất cả images
  async getAllImages(): Promise<Image[]> {
    try {
      const response = await api.get<ImagesResponse>('/images');
      return response.data.data || [];
    } catch (error) {
      console.error('Error getting all images:', error);
      throw error;
    }
  }

  // Lấy image theo ID
  async getImageById(id: number): Promise<Image | null> {
    try {
      const response = await api.get<ImageResponse>(`/images/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error('Error getting image by id:', error);
      throw error;
    }
  }

  // Lấy tất cả images của một product
  async getImagesByProductId(productId: number): Promise<Image[]> {
    try {
      const response = await api.get<ImagesResponse>(
        `/images/product/${productId}`
      );
      return response.data.data || [];
    } catch (error) {
      console.error('Error getting images by product:', error);
      throw error;
    }
  }

  // Lấy ảnh chính của product
  async getMainImage(productId: number): Promise<Image | null> {
    try {
      const response = await api.get<ImageResponse>(
        `/images/product/${productId}/main`
      );
      return response.data.data || null;
    } catch (error) {
      console.error('Error getting main image:', error);
      throw error;
    }
  }

  // Tạo image mới
  async createImage(imageData: CreateImageDto): Promise<Image> {
    try {
      const response = await api.post<ImageResponse>(
        '/images',
        imageData
      );
      if (!response.data.data) {
        throw new Error('Failed to create image');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error creating image:', error);
      throw error;
    }
  }

  // Cập nhật image
  async updateImage(id: number, imageData: UpdateImageDto): Promise<Image> {
    try {
      const response = await api.put<ImageResponse>(
        `/images/${id}`,
        imageData
      );
      if (!response.data.data) {
        throw new Error('Failed to update image');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error updating image:', error);
      throw error;
    }
  }

  // Đặt ảnh chính cho product
  async setMainImage(id: number, productId: number): Promise<Image> {
    try {
      const response = await api.put<ImageResponse>(
        `/images/${id}/set-main`,
        { productid: productId }
      );
      if (!response.data.data) {
        throw new Error('Failed to set main image');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error setting main image:', error);
      throw error;
    }
  }

  // Xóa image
  async deleteImage(id: number): Promise<void> {
    try {
      await api.delete<DeleteImageResponse>(`/images/${id}`);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  // Xóa tất cả images của product
  async deleteImagesByProductId(productId: number): Promise<number> {
    try {
      const response = await api.delete<DeleteImageResponse>(
        `/images/product/${productId}`
      );
      return response.data.count || 0;
    } catch (error) {
      console.error('Error deleting images by product:', error);
      throw error;
    }
  }

  // Upload image (nếu cần xử lý upload file)
  async uploadImage(file: File, productId?: number, isMain?: boolean): Promise<Image> {
    try {
      const formData = new FormData();
      formData.append('image', file);
      if (productId) formData.append('productid', productId.toString());
      if (isMain !== undefined) formData.append('ismain', isMain.toString());

      const response = await api.post<ImageResponse>(
        '/images/uploads',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (!response.data.data) {
        throw new Error('Failed to upload image');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
}

export default new ImageService();