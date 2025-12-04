import axios, { AxiosError } from 'axios';
import {
  Role,
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponse,
  RolesResponse,
  RoleWithUsersResponse,
  ApiError
} from '../types/role';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class RoleApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/roles`;
  }

  // Lấy tất cả roles
  async getAllRoles(): Promise<Role[]> {
    try {
      const response = await axios.get<RolesResponse>(this.baseUrl);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Lấy role theo ID
  async getRoleById(id: number): Promise<Role> {
    try {
      const response = await axios.get<RoleResponse>(`${this.baseUrl}/${id}`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Tạo role mới
  async createRole(data: CreateRoleDto): Promise<Role> {
    try {
      const response = await axios.post<RoleResponse>(this.baseUrl, data);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Cập nhật role
  async updateRole(id: number, data: UpdateRoleDto): Promise<Role> {
    try {
      const response = await axios.put<RoleResponse>(`${this.baseUrl}/${id}`, data);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Xóa role
  async deleteRole(id: number): Promise<Role> {
    try {
      const response = await axios.delete<RoleResponse>(`${this.baseUrl}/${id}`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Lấy danh sách users theo role
  async getUsersByRole(id: number): Promise<{ role: Role; users: any[]; count: number }> {
    try {
      const response = await axios.get<RoleWithUsersResponse>(`${this.baseUrl}/${id}/users`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // Xử lý lỗi
  private handleError(error: unknown): void {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiError>;
      const errorMessage = axiosError.response?.data?.message || axiosError.message;
      console.error('API Error:', errorMessage);
    } else {
      console.error('Unexpected Error:', error);
    }
  }
}

export const roleApiService = new RoleApiService();
export default roleApiService;