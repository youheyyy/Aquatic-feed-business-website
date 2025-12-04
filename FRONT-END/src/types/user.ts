// src/types/user.ts

export interface User {
  userid: number;
  username: string;
  phone?: string;
  email: string;
  roleid: number;
  avata?: string;
  rolename?: string;
}

export interface Role {
  roleid: number;
  rolename: string;
  description?: string;
  created_at?: string;
  user_count?: number;
}

export interface Permission {
  permissionid: number;
  permissionname: string;
  description?: string;
}

export interface UserPermissionData {
  userId: number;
  username: string;
  roleId: number;
  roleName: string;
  permissions: Permission[];
}

export interface CreateUserRequest {
  username: string;
  password: string;
  phone?: string;
  email: string;
  roleId?: number;
  avata?: string;
}

export interface UpdateUserRequest {
  username?: string;
  phone?: string;
  email?: string;
  roleId?: number;
  avata?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface AssignRoleRequest {
  roleId: number;
}

export interface BulkAssignRoleRequest {
  userIds: number[];
  roleId: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  total?: number;
  error?: string;
}