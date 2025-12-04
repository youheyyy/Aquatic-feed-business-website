// src/api/userService.ts
import axios from 'axios';
import {
  User,
  Role,
  UserPermissionData,
  CreateUserRequest,
  UpdateUserRequest,
  ChangePasswordRequest,
  AssignRoleRequest,
  BulkAssignRoleRequest,
  ApiResponse
} from '../types/user';

const API_BASE_URL = 'http://localhost:5000/api'; // Thay đổi theo URL backend của bạn

// Tạo axios instance với token
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor để thêm token vào mọi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const userService = {
  // ========== USER MANAGEMENT ==========

  // Lấy danh sách tất cả users
  getAllUsers: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get('/users');
    return response.data;
  },

  // Lấy user theo ID
  getUserById: async (id: number): Promise<ApiResponse<User>> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Tạo user mới
  createUser: async (userData: CreateUserRequest): Promise<ApiResponse<User>> => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Cập nhật user
  updateUser: async (id: number, userData: UpdateUserRequest): Promise<ApiResponse<User>> => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Đổi mật khẩu
  changePassword: async (id: number, passwordData: ChangePasswordRequest): Promise<ApiResponse<void>> => {
    const response = await api.put(`/users/${id}/change-password`, passwordData);
    return response.data;
  },

  // Xóa user
  deleteUser: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // ========== ROLE & PERMISSION MANAGEMENT ==========

  // Lấy danh sách tất cả roles
  getAllRoles: async (): Promise<ApiResponse<Role[]>> => {
    const response = await api.get('/users/roles/all');
    return response.data;
  },

  // Lấy danh sách users theo role
  getUsersByRole: async (roleId: number): Promise<ApiResponse<User[]>> => {
    const response = await api.get(`/users/role/${roleId}`);
    return response.data;
  },

  // Cấp quyền cho user
  assignRole: async (id: number, roleData: AssignRoleRequest): Promise<ApiResponse<User>> => {
    const response = await api.put(`/users/${id}/assign-role`, roleData);
    return response.data;
  },

  // Cập nhật quyền cho nhiều users cùng lúc
  bulkAssignRole: async (bulkData: BulkAssignRoleRequest): Promise<ApiResponse<User[]>> => {
    const response = await api.post('/users/bulk-assign-role', bulkData);
    return response.data;
  },

  // Lấy danh sách permissions của user
  getUserPermissions: async (id: number): Promise<ApiResponse<UserPermissionData>> => {
    const response = await api.get(`/users/${id}/permissions`);
    return response.data;
  },

  // Kiểm tra user có quyền cụ thể không
  checkUserPermission: async (id: number, permission: string): Promise<ApiResponse<{
    userId: number;
    username: string;
    permission: string;
    hasPermission: boolean;
  }>> => {
    const response = await api.get(`/users/${id}/check-permission`, {
      params: { permission }
    });
    return response.data;
  },
};