// src/pages/EmployeeList.tsx
import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Eye, Edit2, Trash2, Users, X, Save, Plus } from 'lucide-react';
import { employeeService } from '../../api/employeeService';
import { Employee, UpdateEmployeeData, CreateEmployeeData } from '../../types/employee';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);
const API_URL = 'http://localhost:5000';

// Helper function to get full avatar URL
const getAvatarUrl = (avata: string | null | undefined) => {
  if (!avata) return null;

  console.log('🖼️ Avatar from DB:', avata);

  // If avata already starts with http, return as is (external URL)
  if (avata.startsWith('http')) {
    console.log('✅ Using external URL');
    return avata;
  }

  // Handle paths that start with /uploads or uploads
  if (avata.startsWith('/uploads') || avata.startsWith('uploads')) {
    const cleanPath = avata.startsWith('/') ? avata : `/${avata}`;
    const fullUrl = `${API_URL}${cleanPath}`;
    console.log('✅ Using uploads folder:', fullUrl);
    return fullUrl;
  }

  // Default: prepend API URL
  const fullUrl = `${API_URL}${avata.startsWith('/') ? '' : '/'}${avata}`;
  console.log('✅ Using default path:', fullUrl);
  return fullUrl;
};

const EmployeeList: React.FC = () => {
  // Danh sách vị trí cho công ty thức ăn thủy sản
  const POSITIONS = [
    'Nhân viên giao hàng',
    'Nhân viên kho',
    'Nhân viên marketing',
    'Nhân viên thu mua',
    'Trợ lý giám đốc',
    'Trưởng phòng kinh doanh',
    'Trưởng phòng kỹ thuật'
  ];

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateEmployeeData>({});
  const [createFormData, setCreateFormData] = useState<CreateEmployeeData>({
    fullname: '',
    position: '',
    salary: 0,
    gender: '',
    phone: '',
    username: '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  // Lấy danh sách nhân viên
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await employeeService.getAllEmployees();
      console.log('📋 Employees data:', data);
      // Sắp xếp theo employeeid tăng dần để hiển thị theo thứ tự
      const sortedData = data.sort((a, b) => a.employeeid - b.employeeid);
      setEmployees(sortedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  // Tìm kiếm nhân viên
  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      fetchEmployees();
      return;
    }
    try {
      setLoading(true);
      setError('');
      const data = await employeeService.searchEmployees(searchKeyword);
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  // Lọc theo vị trí
  const handleFilterByPosition = async () => {
    if (!selectedPosition) {
      fetchEmployees();
      return;
    }
    try {
      setLoading(true);
      setError('');
      const data = await employeeService.getEmployeesByPosition(selectedPosition);
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  // Xóa nhân viên
  const handleDelete = async (id: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa?',
      text: 'Bạn có chắc muốn xóa nhân viên này? Hành động này không thể hoàn tác!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      await employeeService.deleteEmployee(id);
      await MySwal.fire({
        title: 'Đã xóa!',
        text: 'Nhân viên đã được xóa thành công',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      fetchEmployees();
    } catch (err) {
      await MySwal.fire({
        title: 'Lỗi!',
        text: err instanceof Error ? err.message : 'Có lỗi xảy ra khi xóa',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  // Mở modal xem chi tiết
  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setViewModalOpen(true);
  };

  // Mở modal chỉnh sửa
  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditFormData({
      fullname: employee.fullname,
      position: employee.position,
      salary: employee.salary,
      gender: employee.gender,
      phone: employee.phone,
      email: employee.email,
    });
    setEditModalOpen(true);
  };

  // Mở modal tạo mới
  const handleOpenCreateModal = () => {
    setCreateFormData({
      fullname: '',
      position: '',
      salary: 0,
      gender: '',
      phone: '',
      username: '',
      password: '',
    });
    setCreateModalOpen(true);
  };

  // Lưu thay đổi
  const handleSaveEdit = async () => {
    if (!selectedEmployee) return;

    try {
      setSaving(true);
      await employeeService.updateEmployee(selectedEmployee.employeeid, editFormData);
      await MySwal.fire({
        title: 'Thành công!',
        text: 'Cập nhật thông tin nhân viên thành công',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      setEditModalOpen(false);
      fetchEmployees();
    } catch (err) {
      await MySwal.fire({
        title: 'Lỗi!',
        text: err instanceof Error ? err.message : 'Có lỗi xảy ra khi cập nhật',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setSaving(false);
    }
  };

  // Tạo nhân viên mới
  const handleCreateEmployee = async () => {
    if (!createFormData.fullname || !createFormData.position || !createFormData.username || !createFormData.password) {
      await MySwal.fire({
        title: 'Thiếu thông tin!',
        text: 'Vui lòng điền đầy đủ thông tin bắt buộc (Tên tài khoản, Mật khẩu, Họ tên, Vị trí)',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    try {
      setSaving(true);
      // Tự động tạo email với @aquafeed.com
      const employeeDataWithEmail = {
        ...createFormData,
        email: `${createFormData.username}@aquafeed.com`
      };
      await employeeService.createEmployee(employeeDataWithEmail);
      await MySwal.fire({
        title: 'Thành công!',
        html: `
          <p>Nhân viên <strong>${createFormData.fullname}</strong> đã được tạo thành công!</p>
          <p class="text-sm text-gray-600 mt-2">Email: ${createFormData.username}@aquafeed.com</p>
        `,
        icon: 'success',
        timer: 3000,
        showConfirmButton: false
      });
      setCreateModalOpen(false);
      fetchEmployees();
    } catch (err) {
      await MySwal.fire({
        title: 'Lỗi!',
        text: err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo nhân viên',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p className="font-medium">Lỗi: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Danh sách nhân viên</h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý thông tin nhân viên trong hệ thống</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg">
            <Users className="text-blue-600" size={20} />
            <span className="text-sm font-medium text-gray-700">
              Tổng số: <span className="text-blue-600 font-bold">{employees.length}</span> nhân viên
            </span>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg flex items-center gap-2 font-medium"
          >
            <Plus size={20} />
            Thêm nhân viên
          </button>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tìm kiếm */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Tìm kiếm</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên, vị trí, email, phone..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Search size={18} />
                Tìm kiếm
              </button>
              <button
                onClick={fetchEmployees}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
              >
                <RefreshCw size={18} />
                Reset
              </button>
            </div>
          </div>

          {/* Lọc theo vị trí */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Lọc theo vị trí</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                >
                  <option value="">Tất cả vị trí</option>
                  {POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleFilterByPosition}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Filter size={18} />
                Lọc
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Mã NV</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Họ tên</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Vị trí</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Lương</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Giới tính</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Số điện thoại</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.map((emp) => (
                <tr key={emp.employeeid} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{emp.employeeid}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        {emp.avata ? (
                          <img
                            src={getAvatarUrl(emp.avata) || ''}
                            alt={emp.fullname}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"
                          style={{ display: emp.avata ? 'none' : 'flex' }}
                        >
                          <span className="text-blue-600 font-semibold text-sm">
                            {emp.fullname?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{emp.fullname}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {emp.position}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                    {emp.salary ? new Intl.NumberFormat('vi-VN').format(emp.salary) : 'N/A'} ₫
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {emp.gender || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {emp.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {emp.email || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleViewEmployee(emp)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chi tiết"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleEditEmployee(emp)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Sửa"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(emp.employeeid)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {employees.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500 text-lg">Không tìm thấy nhân viên nào</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewModalOpen && selectedEmployee && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setViewModalOpen(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Chi Tiết Nhân Viên</h2>
              <button onClick={() => setViewModalOpen(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ width: '150px', height: '150px', backgroundColor: '#f3f4f6', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {selectedEmployee.avata ? (
                  <img
                    src={getAvatarUrl(selectedEmployee.avata) || ''}
                    alt={selectedEmployee.fullname}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextElementSibling) {
                        (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                      }
                    }}
                  />
                ) : null}
                <div
                  style={{ width: '100%', height: '100%', backgroundColor: '#dbeafe', display: selectedEmployee.avata ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', fontWeight: 'bold', color: '#2563eb' }}
                >
                  {selectedEmployee.fullname?.charAt(0).toUpperCase()}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>{selectedEmployee.fullname}</h3>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>ID: #{selectedEmployee.employeeid}</div>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>Username: {selectedEmployee.username || 'N/A'}</div>
                <div style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: '#eff6ff', color: '#2563eb', borderRadius: '6px', fontSize: '13px', fontWeight: 500, marginRight: '8px' }}>
                  {selectedEmployee.position}
                </div>
                <span style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: selectedEmployee.rolename === 'Admin' ? '#f3e8ff' : '#f3f4f6', color: selectedEmployee.rolename === 'Admin' ? '#7c3aed' : '#6b7280', borderRadius: '6px', fontSize: '13px', fontWeight: 500 }}>
                  {selectedEmployee.rolename || 'N/A'}
                </span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Vị trí</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedEmployee.position || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Giới tính</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedEmployee.gender || 'N/A'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Lương</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a' }}>
                    {selectedEmployee.salary ? new Intl.NumberFormat('vi-VN').format(selectedEmployee.salary) : 'N/A'} VNĐ
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Role</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedEmployee.rolename || 'N/A'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Số điện thoại</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedEmployee.phone || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Email</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedEmployee.email || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
              <button onClick={() => setViewModalOpen(false)}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Edit Modal */}
      {editModalOpen && selectedEmployee && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setEditModalOpen(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Chỉnh Sửa Nhân Viên</h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Họ và tên *</label>
              <input
                type="text"
                value={editFormData.fullname || ''}
                onChange={(e) => setEditFormData({ ...editFormData, fullname: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                placeholder="Nhập họ và tên"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Vị trí *</label>
                <select
                  value={editFormData.position || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, position: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}
                >
                  <option value="">Chọn vị trí</option>
                  {POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Giới tính</label>
                <select
                  value={editFormData.gender || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}
                >
                  <option value="">Chọn giới tính</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Lương</label>
              <input
                type="number"
                value={editFormData.salary || ''}
                onChange={(e) => setEditFormData({ ...editFormData, salary: Number(e.target.value) })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                placeholder="Nhập lương"
              />
              {editFormData.salary && (
                <div style={{ marginTop: '4px', fontSize: '12px', color: '#6b7280' }}>
                  Hiển thị: {new Intl.NumberFormat('vi-VN').format(editFormData.salary)} ₫
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Số điện thoại</label>
                <input
                  type="tel"
                  value={editFormData.phone || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                  placeholder="Nhập số điện thoại"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Email</label>
                <input
                  type="email"
                  value={editFormData.email || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                  placeholder="Nhập email"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setEditModalOpen(false)}
                disabled={saving}
                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: saving ? 0.6 : 1 }}
              >
                Hủy
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: saving ? 0.6 : 1 }}
              >
                {saving ? 'Đang lưu...' : 'Cập Nhật'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <Plus size={24} />
                <h2 className="text-xl font-bold">Thêm nhân viên mới</h2>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 hover:bg-purple-500 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Tên tài khoản * <span className="text-xs text-gray-500">(Email: tentaikhoan@aquafeed.com)</span></label>
                  <input
                    type="text"
                    value={createFormData.username}
                    onChange={(e) => setCreateFormData({ ...createFormData, username: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Nhập username"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Mật khẩu *</label>
                  <input
                    type="password"
                    value={createFormData.password || ''}
                    onChange={(e) => setCreateFormData({ ...createFormData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Nhập mật khẩu"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-700">Họ và tên *</label>
                  <input
                    type="text"
                    value={createFormData.fullname}
                    onChange={(e) => setCreateFormData({ ...createFormData, fullname: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Nhập họ và tên"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Vị trí *</label>
                  <select
                    value={createFormData.position}
                    onChange={(e) => setCreateFormData({ ...createFormData, position: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  >
                    <option value="">Chọn vị trí</option>
                    {POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Lương</label>
                  <input
                    type="number"
                    value={createFormData.salary || ''}
                    onChange={(e) => setCreateFormData({ ...createFormData, salary: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Nhập lương"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Giới tính</label>
                  <select
                    value={createFormData.gender || ''}
                    onChange={(e) => setCreateFormData({ ...createFormData, gender: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Số điện thoại</label>
                  <input
                    type="tel"
                    value={createFormData.phone || ''}
                    onChange={(e) => setCreateFormData({ ...createFormData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Nhập số điện thoại"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 rounded-b-xl border-t">
              <button
                onClick={() => setCreateModalOpen(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                disabled={saving}
              >
                Hủy
              </button>
              <button
                onClick={handleCreateEmployee}
                disabled={saving}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Đang tạo...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Tạo nhân viên
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;