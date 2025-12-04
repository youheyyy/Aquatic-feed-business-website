// src/pages/EmployeeList.tsx
import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Eye, Edit2, Trash2, Users, X, Save, Plus } from 'lucide-react';
import { employeeService } from '../../api/employeeService';
import { Employee, UpdateEmployeeData, CreateEmployeeData } from '../../types/employee';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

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
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tên tài khoản</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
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
                    <div className="text-sm font-medium text-gray-900">{emp.fullname}</div>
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {emp.username || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.rolename === 'Admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                      {emp.rolename || 'N/A'}
                    </span>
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <Eye size={24} />
                <h2 className="text-xl font-bold">Chi tiết nhân viên</h2>
              </div>
              <button
                onClick={() => setViewModalOpen(false)}
                className="p-1 hover:bg-blue-500 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Mã NV</label>
                  <p className="text-lg font-medium text-gray-900">#{selectedEmployee.employeeid}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Tên tài khoản</label>
                  <p className="text-lg font-medium text-gray-900">{selectedEmployee.username || 'N/A'}</p>
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Họ và tên</label>
                  <p className="text-lg font-medium text-gray-900">{selectedEmployee.fullname}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Vị trí</label>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {selectedEmployee.position}
                  </span>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Lương</label>
                  <p className="text-lg font-medium text-green-600">
                    {selectedEmployee.salary ? new Intl.NumberFormat('vi-VN').format(selectedEmployee.salary) : 'N/A'} ₫
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Giới tính</label>
                  <p className="text-lg font-medium text-gray-900">{selectedEmployee.gender || 'N/A'}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Số điện thoại</label>
                  <p className="text-lg font-medium text-gray-900">{selectedEmployee.phone || 'N/A'}</p>
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Email</label>
                  <p className="text-lg font-medium text-gray-900">{selectedEmployee.email || 'N/A'}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Role</label>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${selectedEmployee.rolename === 'Admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                    {selectedEmployee.rolename || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end rounded-b-xl border-t">
              <button
                onClick={() => setViewModalOpen(false)}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <Edit2 size={24} />
                <h2 className="text-xl font-bold">Chỉnh sửa nhân viên</h2>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 hover:bg-green-500 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-700">Họ và tên *</label>
                  <input
                    type="text"
                    value={editFormData.fullname || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, fullname: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    placeholder="Nhập họ và tên"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Vị trí *</label>
                  <select
                    value={editFormData.position || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, position: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  >
                    <option value="">Chọn vị trí</option>
                    {POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Lương</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={editFormData.salary || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, salary: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      placeholder="Nhập lương"
                    />
                    {editFormData.salary && (
                      <div className="mt-1 text-xs text-gray-500">
                        Hiển thị: {new Intl.NumberFormat('vi-VN').format(editFormData.salary)} ₫
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Giới tính</label>
                  <select
                    value={editFormData.gender || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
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
                    value={editFormData.phone || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    placeholder="Nhập số điện thoại"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={editFormData.email || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    placeholder="Nhập email"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 rounded-b-xl border-t">
              <button
                onClick={() => setEditModalOpen(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                disabled={saving}
              >
                Hủy
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Lưu thay đổi
                  </>
                )}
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