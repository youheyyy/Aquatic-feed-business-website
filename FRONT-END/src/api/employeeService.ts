// src/api/employeeService.ts
import { Employee, EmployeeResponse, CreateEmployeeData, UpdateEmployeeData } from '../types/employee';

const API_BASE_URL = 'http://localhost:5000/api/employees'; // Thay đổi port theo backend của bạn

// Helper function để xử lý response
const handleResponse = async (response: Response) => {
  const contentType = response.headers.get('content-type');
  
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error(`Server trả về HTML thay vì JSON. Kiểm tra URL: ${response.url}`);
  }
  
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

export const employeeService = {
  // Lấy tất cả nhân viên
  getAllEmployees: async (): Promise<Employee[]> => {
    try {
      const response = await fetch(API_BASE_URL);
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return Array.isArray(data.data) ? data.data : [];
    } catch (error) {
      console.error('getAllEmployees error:', error);
      throw error;
    }
  },

  // Lấy nhân viên theo ID
  getEmployeeById: async (id: number): Promise<Employee> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`);
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return data.data as Employee;
    } catch (error) {
      console.error('getEmployeeById error:', error);
      throw error;
    }
  },

  // Lấy nhân viên theo UserID
  getEmployeeByUserId: async (userid: number): Promise<Employee> => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/${userid}`);
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return data.data as Employee;
    } catch (error) {
      console.error('getEmployeeByUserId error:', error);
      throw error;
    }
  },

  // Tìm kiếm nhân viên
  searchEmployees: async (keyword: string): Promise<Employee[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(keyword)}`);
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return Array.isArray(data.data) ? data.data : [];
    } catch (error) {
      console.error('searchEmployees error:', error);
      throw error;
    }
  },

  // Lấy nhân viên theo vị trí
  getEmployeesByPosition: async (position: string): Promise<Employee[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/position/${encodeURIComponent(position)}`);
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return Array.isArray(data.data) ? data.data : [];
    } catch (error) {
      console.error('getEmployeesByPosition error:', error);
      throw error;
    }
  },

  // Tạo nhân viên mới
  createEmployee: async (employeeData: CreateEmployeeData): Promise<Employee> => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return data.data as Employee;
    } catch (error) {
      console.error('createEmployee error:', error);
      throw error;
    }
  },

  // Cập nhật nhân viên
  updateEmployee: async (id: number, employeeData: UpdateEmployeeData): Promise<Employee> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
      return data.data as Employee;
    } catch (error) {
      console.error('updateEmployee error:', error);
      throw error;
    }
  },

  // Xóa nhân viên
  deleteEmployee: async (id: number): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });
      const data: EmployeeResponse = await handleResponse(response);
      if (!data.success) throw new Error(data.message);
    } catch (error) {
      console.error('deleteEmployee error:', error);
      throw error;
    }
  }
};