export interface Role {
  roleid: number;
  rolename: string;
  user_count?: number;
}

export interface RoleUser {
  userid: number;
  username: string;
  email: string;
  phone: string | null;
}

export interface CreateRoleDto {
  rolename: string;
}

export interface UpdateRoleDto {
  rolename: string;
}

export interface RoleResponse {
  success: boolean;
  message: string;
  data: Role;
}

export interface RolesResponse {
  success: boolean;
  message: string;
  data: Role[];
  count: number;
}

export interface RoleWithUsersResponse {
  success: boolean;
  message: string;
  data: {
    role: Role;
    users: RoleUser[];
    count: number;
  };
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
}