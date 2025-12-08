// src/pages/admin/UserAdmin.tsx
import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import axiosInstance from '../../utils/axiosConfig';
import { User, Role, Permission } from '../../types/user';
import { Users, UserPlus, Shield, UserCheck, Trash2, Eye, X } from 'lucide-react';

const MySwal = withReactContent(Swal);

const UserAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('users');

  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // View User Modal state
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [viewUserPermissions, setViewUserPermissions] = useState<Permission[]>([]);
  const [loadingViewUser, setLoadingViewUser] = useState(false);

  // Roles state
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(0);
  const [usersInRole, setUsersInRole] = useState<User[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);


  const [showUsersInRoleModal, setShowUsersInRoleModal] = useState(false);
  const [selectedRoleName, setSelectedRoleName] = useState<string>('');

  // Create User state
  const [createForm, setCreateForm] = useState({
    username: '',
    password: '',
    email: '',
    phone: '',
    roleId: 2
  });
  const [createMessage, setCreateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Assign Role state
  const [assignUserId, setAssignUserId] = useState<number>(0);
  const [assignRoleId, setAssignRoleId] = useState<number>(0);
  const [assignMessage, setAssignMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ========== FETCH FUNCTIONS ==========
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await axiosInstance.get('/users');
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi tải users',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchUserDetailForView = async (user: User) => {
    try {
      setLoadingViewUser(true);
      setViewUser(user);
      setShowViewModal(true);

      const permRes = await axiosInstance.get(`/users/${user.userid}/permissions`);
      if (permRes.data.success) setViewUserPermissions(permRes.data.data.permissions);
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi tải thông tin user',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoadingViewUser(false);
    }
  };

  const fetchRoles = async () => {
    try {
      setLoadingRoles(true);
      const response = await axiosInstance.get('/users/roles/all');
      if (response.data.success) {
        setRoles(response.data.data);
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi tải roles',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoadingRoles(false);
    }
  };

  const fetchUsersByRole = async (roleId: number, roleName: string) => {
    try {
      const response = await axiosInstance.get(`/users/role/${roleId}`);
      if (response.data.success) {
        setUsersInRole(response.data.data);
        setSelectedRoleId(roleId);
        setSelectedRoleName(roleName);
        setShowUsersInRoleModal(true);
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi tải users theo role',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  // ========== ACTIONS ==========
  const handleDeleteUser = async (user: User) => {
    // Prevent deleting admin accounts
    if (user.roleid === 1) {
      MySwal.fire({
        icon: 'error',
        title: 'Không thể xóa!',
        text: 'Không thể xóa tài khoản Admin',
        confirmButtonColor: '#f90808ff'
      });
      return;
    }

    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      html: `Bạn có chắc muốn xóa user <strong>${user.username}</strong>?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: false,  // Hủy bên trái, Xóa bên phải
    });

    if (!result.isConfirmed) return;

    try {
      await axiosInstance.delete(`/users/${user.userid}`);
      await MySwal.fire({
        icon: 'success',
        title: 'Đã xóa!',
        text: 'Xóa user thành công',
        confirmButtonColor: '#3b82f6',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      fetchUsers();
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi xóa user',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateMessage(null);
    try {
      const response = await axiosInstance.post('/users', createForm);
      if (response.data.success) {
        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Tạo user thành công!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        setCreateForm({ username: '', password: '', email: '', phone: '', roleId: 2 });
        fetchUsers();
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi tạo user',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignUserId || !assignRoleId) {
      MySwal.fire({
        icon: 'warning',
        title: 'Thiếu thông tin',
        text: 'Vui lòng chọn user và role',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    setAssignMessage(null);
    try {
      const response = await axiosInstance.put(`/users/${assignUserId}/assign-role`, { roleId: assignRoleId });
      if (response.data.success) {
        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Cấp quyền thành công!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        fetchUsers();
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi cấp quyền',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  // ========== TAB CONFIG ==========
  const tabs = [
    { id: 'users', label: 'Danh sách người dùng', icon: Users },
    { id: 'create', label: 'Tạo người dùng', icon: UserPlus },
    { id: 'roles', label: 'Vai trò', icon: Shield },
    { id: 'assign', label: 'Cấp quyền', icon: UserCheck }
  ];

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl font-semibold text-gray-900">Quản lý người dùng</h1>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6">
          <nav className="flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors
                    ${activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">

          {/* TAB: DANH SÁCH USERS */}
          {activeTab === 'users' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Danh sách người dùng</h2>
                  <p className="text-sm text-gray-500 mt-1">Tổng số: {users.length} người dùng</p>
                </div>
              </div>

              {loadingUsers ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã người dùng</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên người dùng</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số điện thoại</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vai trò</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.userid} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.userid}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.username}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.phone || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {user.rolename || `Role ${user.roleid}`}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => fetchUserDetailForView(user)}
                                className="inline-flex items-center gap-1 text-green-600 hover:text-green-900 transition-colors"
                              >
                                <Eye size={16} />
                                Xem
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className={`inline-flex items-center gap-1 transition-colors ${user.roleid === 1
                                  ? 'text-gray-400 cursor-not-allowed'
                                  : 'text-red-600 hover:text-red-900'
                                  }`}
                                disabled={user.roleid === 1}
                                title={user.roleid === 1 ? 'Không thể xóa tài khoản Admin' : 'Xóa user'}
                              >
                                <Trash2 size={16} />
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: TẠO USER */}
          {activeTab === 'create' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Tạo người dùng mới</h2>

              {createMessage && (
                <div className={`
                  mb-6 p-4 rounded-lg border
                  ${createMessage.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                  }
                `}>
                  {createMessage.text}
                </div>
              )}

              <form onSubmit={handleCreateUser} className="max-w-2xl">
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tên người dùng <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={createForm.username}
                      onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Nhập username"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mật khẩu <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={createForm.password}
                      onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Nhập password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={createForm.email}
                      onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Nhập email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại
                    </label>
                    <input
                      type="text"
                      value={createForm.phone}
                      onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Nhập số điện thoại"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vai trò
                    </label>
                    <select
                      value={createForm.roleId}
                      onChange={(e) => setCreateForm({ ...createForm, roleId: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    >
                      {roles.map(role => (
                        <option key={role.roleid} value={role.roleid}>
                          {role.rolename}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Tạo người dùng
                </button>
              </form>
            </div>
          )}

          {/* TAB: ROLES */}
          {activeTab === 'roles' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Danh sách vai trò</h2>
                  <p className="text-sm text-gray-500 mt-1">Tổng số: {roles.length} vai trò</p>
                </div>
              </div>

              {loadingRoles ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto mb-8">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã vai trò</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên vai trò</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mô tả</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {roles.map((role) => (
                          <tr key={role.roleid} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{role.roleid}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                                {role.rolename}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{role.description || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <button
                                onClick={() => {
                                  fetchUsersByRole(role.roleid, role.rolename);
                                }}
                                className="text-blue-600 hover:text-blue-900 font-medium transition-colors"
                              >
                                Xem người dùng
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>


                </>
              )}
            </div>
          )}

          {/* TAB: CẤP QUYỀN */}
          {activeTab === 'assign' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Cấp Quyền cho người dùng</h2>

              {assignMessage && (
                <div className={`
                  mb-6 p-4 rounded-lg border
                  ${assignMessage.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                  }
                `}>
                  {assignMessage.text}
                </div>
              )}

              <form onSubmit={handleAssignRole} className="max-w-2xl">
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chọn người dùng
                    </label>
                    <select
                      value={assignUserId}
                      onChange={(e) => setAssignUserId(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    >
                      <option value={0}>-- Chọn người dùng --</option>
                      {users.map(user => (
                        <option key={user.userid} value={user.userid}>
                          {user.username} ({user.email}) - Role: {user.rolename}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chọn vai trò
                    </label>
                    <select
                      value={assignRoleId}
                      onChange={(e) => setAssignRoleId(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    >
                      <option value={0}>-- Chọn vai trò --</option>
                      {roles.map(role => (
                        <option key={role.roleid} value={role.roleid}>
                          {role.rolename}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Cấp Quyền
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* View User Modal */}
      {showViewModal && viewUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowViewModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Chi tiết User</h2>
              <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin cơ bản</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">ID</p>
                    <p className="text-base font-medium text-gray-900 mt-1">{viewUser.userid}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Username</p>
                    <p className="text-base font-medium text-gray-900 mt-1">{viewUser.username}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-base font-medium text-gray-900 mt-1">{viewUser.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-base font-medium text-gray-900 mt-1">{viewUser.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="text-base font-medium text-gray-900 mt-1">
                      <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {viewUser.rolename || `Role ${viewUser.roleid}`}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Permissions ({viewUserPermissions.length})
                </h3>
                {loadingViewUser ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  </div>
                ) : viewUserPermissions.length > 0 ? (
                  <ul className="space-y-2">
                    {viewUserPermissions.map((perm) => (
                      <li key={perm.permissionid} className="flex items-start gap-2 p-3 bg-white rounded-lg border border-gray-200">
                        <Shield size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-gray-900">{perm.permissionname}</p>
                          {perm.description && (
                            <p className="text-sm text-gray-500 mt-1">{perm.description}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-center py-8">User này chưa có permissions nào</p>
                )}
              </div>
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* View Users in Role Modal */}
      {showUsersInRoleModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowUsersInRoleModal(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '900px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Danh sách người dùng</h2>
                <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>Vai trò: <span style={{ fontWeight: 600, color: '#2563eb' }}>{selectedRoleName}</span></p>
              </div>
              <button onClick={() => setShowUsersInRoleModal(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
              <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>Tổng số: <span style={{ fontWeight: 600, color: '#1f2937' }}>{usersInRole.length}</span> người dùng</p>

              {usersInRole.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Mã người dùng</th>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Tên người dùng</th>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Email</th>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Số điện thoại</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersInRole.map((user) => (
                        <tr key={user.userid} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap', fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>{user.userid}</td>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap', fontSize: '14px', color: '#1f2937' }}>{user.username}</td>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap', fontSize: '14px', color: '#6b7280' }}>{user.email}</td>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap', fontSize: '14px', color: '#6b7280' }}>{user.phone || 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ color: '#6b7280', textAlign: 'center', padding: '32px 0' }}>Không có user nào trong role này</p>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px', marginTop: '20px' }}>
              <button onClick={() => setShowUsersInRoleModal(false)}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserAdmin;