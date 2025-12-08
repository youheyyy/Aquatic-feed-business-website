// src/types/employee.ts
export interface Employee {
  employeeid: number;
  userid: number;
  fullname: string;
  position: string;
  salary?: number;
  gender?: string;
  phone?: string;
  email?: string;
  username?: string;
  user_email?: string;
  rolename?: string;
  avata?: string | null;
}

export interface EmployeeResponse {
  success: boolean;
  message: string;
  data?: Employee | Employee[];
  total?: number;
  error?: string;
}

export interface CreateEmployeeData {
  fullname: string;
  position: string;
  salary?: number;
  gender?: string;
  phone?: string;
  username: string;  // Username để tạo user tự động
  password?: string;  // Password để tạo user tự động
}

export interface UpdateEmployeeData {
  fullname?: string;
  position?: string;
  salary?: number;
  gender?: string;
  phone?: string;
  email?: string;
}