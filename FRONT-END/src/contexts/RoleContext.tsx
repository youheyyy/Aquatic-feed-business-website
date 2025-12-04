// contexts/RoleContext.tsx
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import roleService from '../api/roleService';
import { Role, CreateRoleDto, UpdateRoleDto } from '../types/role';

interface RoleContextType {
  roles: Role[];
  loading: boolean;
  error: string | null;
  fetchRoles: () => Promise<void>;
  createRole: (data: CreateRoleDto) => Promise<Role | null>;
  updateRole: (id: number, data: UpdateRoleDto) => Promise<Role | null>;
  deleteRole: (id: number) => Promise<boolean>;
  getRoleById: (id: number) => Role | undefined;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const useRoleContext = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRoleContext must be used within a RoleProvider');
  }
  return context;
};

interface RoleProviderProps {
  children: ReactNode;
}

export const RoleProvider: React.FC<RoleProviderProps> = ({ children }) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await roleService.getAllRoles();
      setRoles(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách roles');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRole = async (data: CreateRoleDto): Promise<Role | null> => {
    setLoading(true);
    setError(null);
    try {
      const newRole = await roleService.createRole(data);
      setRoles(prev => [...prev, newRole]);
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
      const updatedRole = await roleService.updateRole(id, data);
      setRoles(prev => prev.map(role => role.roleid === id ? updatedRole : role));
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
      await roleService.deleteRole(id);
      setRoles(prev => prev.filter(role => role.roleid !== id));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi xóa role');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getRoleById = useCallback((id: number): Role | undefined => {
    return roles.find(role => role.roleid === id);
  }, [roles]);

  const value: RoleContextType = {
    roles,
    loading,
    error,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    getRoleById,
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
};