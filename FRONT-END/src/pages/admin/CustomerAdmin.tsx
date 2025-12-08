// src/pages/admin/CustomerList.tsx
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Edit2, Trash2, Users, X, ShoppingCart, DollarSign, Calendar, Package } from 'lucide-react';
import { customerService } from '../../api/customerService';
import { Customer, CustomerOrder, CustomerStatisticsResponse } from '../../types/customer';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);
const API_URL = 'http://localhost:5000';

// Helper function to get full avatar URL
const getAvatarUrl = (avata: string | null) => {
  if (!avata) return null;
  // If avata already starts with http, return as is
  if (avata.startsWith('http')) return avata;
  // Otherwise, prepend the API URL
  return `${API_URL}${avata.startsWith('/') ? '' : '/'}${avata}`;
};

const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modal states
  const [showViewModal, setShowViewModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [customerStats, setCustomerStats] = useState<CustomerStatisticsResponse | null>(null);
  const [modalLoading, setModalLoading] = useState<boolean>(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    fullname: '',
    address: '',
    city: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customerService.getAllCustomers();
      if (response.success && response.data) {
        setCustomers(response.data);
      } else {
        setCustomers([]);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Lỗi khi tải danh sách khách hàng';
      setError(errorMessage);
      setCustomers([]);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: errorMessage,
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchCustomers();
      return;
    }

    try {
      setLoading(true);
      const response = await customerService.searchCustomers(searchTerm);
      if (response.success && response.data) {
        setCustomers(response.data);
      } else {
        setCustomers([]);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Lỗi khi tìm kiếm';
      setError(errorMessage);
      setCustomers([]);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi tìm kiếm!',
        text: errorMessage,
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleViewCustomer = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowViewModal(true);
    setModalLoading(true);

    try {
      // Fetch orders and statistics
      const [ordersResponse, statsResponse] = await Promise.all([
        customerService.getCustomerOrders(customer.customerid),
        customerService.getCustomerStatistics(customer.customerid)
      ]);

      if (ordersResponse.success && ordersResponse.data) {
        setCustomerOrders(ordersResponse.data);
      }

      if (statsResponse.success && statsResponse.data) {
        setCustomerStats(statsResponse.data);
      }
    } catch (err: any) {
      console.error('Error fetching customer details:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setEditForm({
      fullname: customer.fullname,
      address: customer.address || '',
      city: customer.city || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      // Show loading notification
      MySwal.fire({
        title: 'Đang cập nhật...',
        text: 'Vui lòng đợi',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        heightAuto: false,
        didOpen: () => {
          MySwal.showLoading();
        }
      });

      const response = await customerService.updateCustomer(selectedCustomer.customerid, {
        fullName: editForm.fullname,
        address: editForm.address,
        city: editForm.city
      });

      if (response.success) {
        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Cập nhật thông tin khách hàng thành công',
          confirmButtonColor: '#10b981',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          heightAuto: false,
          customClass: {
            popup: 'animate__animated animate__bounceIn'
          }
        });
        setShowEditModal(false);
        fetchCustomers();
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi cập nhật thông tin khách hàng',
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    }
  };

  const handleDelete = async (id: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      html: 'Bạn có chắc chắn muốn xóa khách hàng này?<br><small style="color: #dc2626;">Hành động này không thể hoàn tác!</small>',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: false,  // Hủy bên trái, Xóa bên phải
      heightAuto: false,
      customClass: {
        popup: 'animate__animated animate__fadeInDown'
      }
    });

    if (!result.isConfirmed) return;

    try {
      // Show loading notification
      MySwal.fire({
        title: 'Đang xóa...',
        text: 'Vui lòng đợi',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        heightAuto: false,
        didOpen: () => {
          MySwal.showLoading();
        }
      });

      const response = await customerService.deleteCustomer(id);
      if (response.success) {
        await MySwal.fire({
          icon: 'success',
          title: 'Đã xóa!',
          text: 'Xóa khách hàng thành công',
          confirmButtonColor: '#10b981',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          heightAuto: false,
          customClass: {
            popup: 'animate__animated animate__fadeInUp'
          }
        });
        fetchCustomers();
      }
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.response?.data?.message || 'Lỗi khi xóa khách hàng',
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Danh sách khách hàng</h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý thông tin khách hàng</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg">
          <Users size={20} />
          <span className="font-semibold">{customers.length}</span>
          <span className="text-sm">khách hàng</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
          >
            <Search size={18} />
            Tìm kiếm
          </button>
          <button
            onClick={fetchCustomers}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Mã khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tên khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Số điện thoại</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Địa chỉ</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Thành phố</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    <Users size={48} className="mx-auto mb-2 text-gray-300" />
                    <p className="font-medium">Không có khách hàng nào</p>
                    <p className="text-sm">Hãy thử tìm kiếm với từ khóa khác</p>
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.customerid} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">#{customer.customerid}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {customer.avata ? (
                            <img
                              src={getAvatarUrl(customer.avata) || ''}
                              alt={customer.fullname}
                              className="h-10 w-10 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"
                            style={{ display: customer.avata ? 'none' : 'flex' }}
                          >
                            <span className="text-blue-600 font-semibold text-sm">
                              {customer.fullname?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{customer.fullname}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{customer.email}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{customer.phone}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{customer.address || '-'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{customer.city || '-'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleViewCustomer(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Chi tiết"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleEditCustomer(customer)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Sửa"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.customerid)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Customer Modal */}

      {showViewModal && selectedCustomer && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowViewModal(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Chi Tiết Khách Hàng</h2>
              <button onClick={() => setShowViewModal(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            {modalLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
                <div style={{ width: '48px', height: '48px', border: '2px solid #e5e7eb', borderTop: '2px solid #2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                  <div style={{ width: '200px', height: '200px', backgroundColor: '#f3f4f6', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                    {selectedCustomer.avata ? (
                      <img
                        src={getAvatarUrl(selectedCustomer.avata) || ''}
                        alt={selectedCustomer.fullname}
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
                      style={{ width: '100%', height: '100%', backgroundColor: '#dbeafe', display: selectedCustomer.avata ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '80px', fontWeight: 'bold', color: '#2563eb' }}
                    >
                      {selectedCustomer.fullname?.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>{selectedCustomer.fullname}</h3>
                    <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>ID: #{selectedCustomer.customerid}</div>
                    <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>Username: {selectedCustomer.username}</div>
                    <div style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: '#eff6ff', color: '#2563eb', borderRadius: '6px', fontSize: '13px', fontWeight: 500 }}>
                      Khách hàng
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Email</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedCustomer.email}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Số điện thoại</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedCustomer.phone}</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Địa chỉ</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedCustomer.address || 'N/A'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Thành phố</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedCustomer.city || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                {customerStats && (
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', marginTop: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Thống kê</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '16px' }}>
                      <div style={{ backgroundColor: '#eff6ff', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', marginBottom: '8px' }}>
                          <ShoppingCart size={20} />
                          <p style={{ fontSize: '13px', fontWeight: 500, margin: 0 }}>Tổng đơn hàng</p>
                        </div>
                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e3a8a', margin: 0 }}>
                          {customerStats.statistics.total_orders}
                        </p>
                      </div>
                      <div style={{ backgroundColor: '#dcfce7', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', marginBottom: '8px' }}>
                          <DollarSign size={20} />
                          <p style={{ fontSize: '13px', fontWeight: 500, margin: 0 }}>Tổng chi tiêu</p>
                        </div>
                        <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#166534', margin: 0 }}>
                          {formatCurrency(customerStats.statistics.total_spent)}
                        </p>
                      </div>
                      <div style={{ backgroundColor: '#f3e8ff', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#9333ea', marginBottom: '8px' }}>
                          <Package size={20} />
                          <p style={{ fontSize: '13px', fontWeight: 500, margin: 0 }}>Giá trị TB</p>
                        </div>
                        <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#581c87', margin: 0 }}>
                          {formatCurrency(customerStats.statistics.avg_order_value)}
                        </p>
                      </div>
                      <div style={{ backgroundColor: '#ffedd5', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ea580c', marginBottom: '8px' }}>
                          <Calendar size={20} />
                          <p style={{ fontSize: '13px', fontWeight: 500, margin: 0 }}>Đơn gần nhất</p>
                        </div>
                        <p style={{ fontSize: '13px', fontWeight: 'bold', color: '#7c2d12', margin: 0 }}>
                          {customerStats.statistics.last_order_date
                            ? formatDate(customerStats.statistics.last_order_date)
                            : 'Chưa có'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Orders */}
                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', marginTop: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Lịch sử đơn hàng</h3>
                  {customerOrders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px 0', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                      <ShoppingCart size={48} style={{ margin: '0 auto 8px', color: '#d1d5db' }} />
                      <p style={{ color: '#6b7280', margin: 0 }}>Chưa có đơn hàng nào</p>
                    </div>
                  ) : (
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f9fafb' }}>
                          <tr>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Mã đơn</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Ngày đặt</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Trạng thái</th>
                            <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Tổng tiền</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customerOrders.map((order, index) => (
                            <tr key={order.orderid} style={{ borderTop: index > 0 ? '1px solid #e5e7eb' : 'none' }}>
                              <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>#{order.orderid}</td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>{formatDate(order.orderdate)}</td>
                              <td style={{ padding: '12px 16px' }}>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '4px 8px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  borderRadius: '9999px',
                                  backgroundColor: order.status === 'completed' ? '#dcfce7' : order.status === 'pending' ? '#fef3c7' : order.status === 'cancelled' ? '#fee2e2' : '#f3f4f6',
                                  color: order.status === 'completed' ? '#166534' : order.status === 'pending' ? '#854d0e' : order.status === 'cancelled' ? '#991b1b' : '#1f2937'
                                }}>
                                  {order.status}
                                </span>
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500, color: '#1f2937', textAlign: 'right' }}>
                                {formatCurrency(order.totalamount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px', marginTop: '20px' }}>
              <button onClick={() => setShowViewModal(false)}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Edit Customer Modal */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            {/* Modal Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900">Sửa thông tin khách hàng</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleUpdateCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên khách hàng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.fullname}
                  onChange={(e) => setEditForm({ ...editForm, fullname: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thành phố
                </label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">Thông tin không thể thay đổi:</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2 font-medium text-gray-900">{selectedCustomer.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Số điện thoại:</span>
                    <span className="ml-2 font-medium text-gray-900">{selectedCustomer.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Username:</span>
                    <span className="ml-2 font-medium text-gray-900 font-mono">{selectedCustomer.username}</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerList;
