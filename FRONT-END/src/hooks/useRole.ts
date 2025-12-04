// hooks/useRoles.hook.ts
import { useState, useEffect, useCallback } from 'react';
import roleApiService from '../api/roleService';
import { Role, CreateRoleDto, UpdateRoleDto, RoleUser } from '../types/role';

export const useRoles = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await roleApiService.getAllRoles();
      setRoles(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  return { roles, loading, error, refetch: fetchRoles };
};

export const useRole = (id: number | null) => {
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRole = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await roleApiService.getRoleById(id);
      setRole(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải thông tin role');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRole();
  }, [fetchRole]);

  return { role, loading, error, refetch: fetchRole };
};

export const useRoleMutations = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createRole = async (data: CreateRoleDto): Promise<Role | null> => {
    setLoading(true);
    setError(null);
    try {
      const newRole = await roleApiService.createRole(data);
      return newRole;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tạo role');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (id: number, data: UpdateRoleDto): Promise<Role | null> => {
    setLoading(true);
    setError(null);
    try {
      const updatedRole = await roleApiService.updateRole(id, data);
      return updatedRole;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi cập nhật role');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteRole = async (id: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await roleApiService.deleteRole(id);
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi xóa role');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { createRole, updateRole, deleteRole, loading, error };
};

export const useRoleUsers = (id: number | null) => {
  const [role, setRole] = useState<Role | null>(null);
  const [users, setUsers] = useState<RoleUser[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await roleApiService.getUsersByRole(id);
      setRole(data.role);
      setUsers(data.users);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách users');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { role, users, loading, error, refetch: fetchUsers };
};