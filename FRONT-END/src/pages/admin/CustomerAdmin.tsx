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
      setError(err.message || 'Lỗi khi tải danh sách khách hàng');
      setCustomers([]);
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
      setError(err.message || 'Lỗi khi tìm kiếm');
      setCustomers([]);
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
      const response = await customerService.updateCustomer(selectedCustomer.customerid, {
        fullName: editForm.fullname,
        address: editForm.address,
        city: editForm.city
      });

      if (response.success) {
        alert('Cập nhật thông tin khách hàng thành công');
        setShowEditModal(false);
        fetchCustomers();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi cập nhật thông tin khách hàng');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) {
      return;
    }

    try {
      const response = await customerService.deleteCustomer(id);
      if (response.success) {
        alert('Xóa khách hàng thành công');
        fetchCustomers();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi xóa khách hàng');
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Chi tiết khách hàng</h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {modalLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {/* Customer Info */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin cơ bản</h3>

                    {/* Avatar Display */}
                    <div className="flex justify-center mb-6">
                      {selectedCustomer.avata ? (
                        <img
                          src={getAvatarUrl(selectedCustomer.avata) || ''}
                          alt={selectedCustomer.fullname}
                          className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        className="h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center border-4 border-white shadow-lg"
                        style={{ display: selectedCustomer.avata ? 'none' : 'flex' }}
                      >
                        <span className="text-blue-600 font-bold text-3xl">
                          {selectedCustomer.fullname?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Mã khách hàng</p>
                        <p className="font-medium text-gray-900">#{selectedCustomer.customerid}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Tên khách hàng</p>
                        <p className="font-medium text-gray-900">{selectedCustomer.fullname}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium text-gray-900">{selectedCustomer.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Số điện thoại</p>
                        <p className="font-medium text-gray-900">{selectedCustomer.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Địa chỉ</p>
                        <p className="font-medium text-gray-900">{selectedCustomer.address || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Thành phố</p>
                        <p className="font-medium text-gray-900">{selectedCustomer.city || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Username</p>
                        <p className="font-medium text-gray-900 font-mono bg-gray-200 px-2 py-1 rounded inline-block">
                          {selectedCustomer.username}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Statistics */}
                  {customerStats && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Thống kê</h3>
                      <div className="grid grid-cols-4 gap-4">
                        <div className="bg-blue-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-blue-600 mb-2">
                            <ShoppingCart size={20} />
                            <p className="text-sm font-medium">Tổng đơn hàng</p>
                          </div>
                          <p className="text-2xl font-bold text-blue-900">
                            {customerStats.statistics.total_orders}
                          </p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-green-600 mb-2">
                            <DollarSign size={20} />
                            <p className="text-sm font-medium">Tổng chi tiêu</p>
                          </div>
                          <p className="text-2xl font-bold text-green-900">
                            {formatCurrency(customerStats.statistics.total_spent)}
                          </p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-purple-600 mb-2">
                            <Package size={20} />
                            <p className="text-sm font-medium">Giá trị TB</p>
                          </div>
                          <p className="text-2xl font-bold text-purple-900">
                            {formatCurrency(customerStats.statistics.avg_order_value)}
                          </p>
                        </div>
                        <div className="bg-orange-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-orange-600 mb-2">
                            <Calendar size={20} />
                            <p className="text-sm font-medium">Đơn gần nhất</p>
                          </div>
                          <p className="text-sm font-bold text-orange-900">
                            {customerStats.statistics.last_order_date
                              ? formatDate(customerStats.statistics.last_order_date)
                              : 'Chưa có'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Orders */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Lịch sử đơn hàng</h3>
                    {customerOrders.length === 0 ? (
                      <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <ShoppingCart size={48} className="mx-auto mb-2 text-gray-300" />
                        <p className="text-gray-500">Chưa có đơn hàng nào</p>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Mã đơn</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ngày đặt</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Trạng thái</th>
                              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Tổng tiền</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {customerOrders.map((order) => (
                              <tr key={order.orderid} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium text-gray-900">#{order.orderid}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{formatDate(order.orderdate)}</td>
                                <td className="px-4 py-3">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                    {order.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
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
