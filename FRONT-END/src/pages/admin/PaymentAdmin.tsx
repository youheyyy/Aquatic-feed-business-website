// src/pages/admin/PaymentAdmin.tsx

import React, { useEffect, useState } from 'react';
import { CreditCard, Trash2, Search, Filter, DollarSign, TrendingUp, Calendar, User, Package } from 'lucide-react';
import { paymentService } from '../../api/paymentService';
import { Payment, TotalRevenue } from '../../types/payment';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);
const API_URL = 'http://localhost:5000';

// Helper function to get full avatar URL
const getAvatarUrl = (avata: string | null) => {
  if (!avata) return null;
  if (avata.startsWith('http')) return avata;
  return `${API_URL}${avata.startsWith('/') ? '' : '/'}${avata}`;
};

const PaymentAdmin: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState<TotalRevenue | null>(null);
  const [methodFilter, setMethodFilter] = useState<string>('all');

  // Mapping trạng thái đơn hàng sang tiếng Việt
  const statusLabels: Record<string, string> = {
    'Pending': 'Chờ xử lý',
    'Processing': 'Đang xử lý',
    'Shipping': 'Đang giao',
    'Completed': 'Hoàn thành',
    'Cancelled': 'Đã hủy'
  };

  useEffect(() => {
    loadPayments();
    loadStats();
  }, []);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getAllPayments();
      if (response.data.success && Array.isArray(response.data.data)) {
        setPayments(response.data.data);
      } else {
        setError('Dữ liệu không hợp lệ');
      }
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await paymentService.getTotalRevenue();
      if (response.data.success && response.data.data) {
        setStats(response.data.data);
      }
    } catch (err: any) {
      console.error('Error loading stats:', err);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      text: 'Bạn có chắc muốn xóa thanh toán này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: false,  // Hủy bên trái, Xóa bên phải
      heightAuto: false,
      buttonsStyling: true,
      showClass: {
        popup: 'swal2-show',
        backdrop: 'swal2-backdrop-show',
        icon: 'swal2-icon-show'
      }
    });

    if (result.isConfirmed) {
      try {
        await paymentService.deletePayment(id);

        // Show success notification
        await MySwal.fire({
          title: 'Đã xóa!',
          text: 'Thanh toán đã được xóa thành công',
          icon: 'success',
          confirmButtonColor: '#10b981',
          timer: 2000,
          timerProgressBar: true,
          heightAuto: false
        });

        loadPayments();
        loadStats();
      } catch (err: any) {
        // Show error notification
        MySwal.fire({
          title: 'Lỗi!',
          text: err.message || 'Lỗi khi xóa thanh toán',
          icon: 'error',
          confirmButtonColor: '#ef4444',
          heightAuto: false
        });
      }
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'N/A';
      }
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    } catch {
      return 'N/A';
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getMethodBadgeColor = (method: string): string => {
    switch (method.toLowerCase()) {
      case 'cash':
      case 'tiền mặt':
        return 'bg-green-100 text-green-800';
      case 'credit card':
      case 'thẻ tín dụng':
        return 'bg-blue-100 text-blue-800';
      case 'bank transfer':
      case 'chuyển khoản':
        return 'bg-purple-100 text-purple-800';
      case 'momo':
        return 'bg-pink-100 text-pink-800';
      case 'zalopay':
        return 'bg-cyan-100 text-cyan-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadgeColor = (status: string): string => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'hoàn thành':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'đang xử lý':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'đã hủy':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredPayments = payments.filter(payment => {
    // Filter by search term
    const matchesSearch =
      (payment.customer_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (payment.method?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (payment.paymentid?.toString() || '').includes(searchTerm) ||
      (payment.orderid?.toString() || '').includes(searchTerm);

    // Filter by payment method
    const matchesMethod = methodFilter === 'all' ||
      payment.method?.toLowerCase() === methodFilter.toLowerCase() ||
      (methodFilter === 'cash' && payment.method?.toLowerCase() === 'tiền mặt') ||
      (methodFilter === 'credit card' && payment.method?.toLowerCase() === 'thẻ tín dụng') ||
      (methodFilter === 'bank transfer' && payment.method?.toLowerCase() === 'chuyển khoản');

    return matchesSearch && matchesMethod;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 font-medium">Lỗi: {error}</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quản lý Thanh toán</h1>
        <p className="text-gray-600">Quản lý các giao dịch thanh toán từ đơn hàng</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Tổng thanh toán</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.total_payments || payments.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CreditCard className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Tổng doanh thu</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats?.total_revenue || payments.reduce((sum, p) => sum + Number(p.amount || 0), 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Trung bình/GD</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats?.average_payment || (payments.length > 0 ? payments.reduce((sum, p) => sum + Number(p.amount || 0), 0) / payments.length : 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Tiền mặt</p>
              <p className="text-2xl font-bold text-gray-900">
                {payments.filter(p => p.method?.toLowerCase() === 'cash' || p.method?.toLowerCase() === 'tiền mặt').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <DollarSign className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm theo ID, khách hàng, phương thức..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium appearance-none bg-white cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <option value="all">Tất cả phương thức</option>
              <option value="cash">💵 Tiền mặt</option>
              <option value="credit card">💳 Thẻ tín dụng</option>
              <option value="bank transfer">🏦 Chuyển khoản</option>
              <option value="momo">📱 MoMo</option>
              <option value="zalopay">💰 ZaloPay</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Mã thanh toán
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Mã đơn hàng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Khách hàng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Phương thức
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Số tiền
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Ngày thanh toán
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <CreditCard size={48} className="text-gray-300 mb-4" />
                      <p className="text-lg font-medium mb-1">Không có thanh toán nào</p>
                      <p className="text-sm">
                        {searchTerm || methodFilter !== 'all' ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm' : 'Chưa có giao dịch thanh toán'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.paymentid} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">#{payment.paymentid}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Package size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">#{payment.orderid}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex-shrink-0">
                          {payment.customer_avata ? (
                            <img
                              src={getAvatarUrl(payment.customer_avata) || ''}
                              alt={payment.customer_name || 'Customer'}
                              className="w-8 h-8 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center"
                            style={{ display: payment.customer_avata ? 'none' : 'flex' }}
                          >
                            <User size={16} className="text-blue-600" />
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{payment.customer_name || 'N/A'}</p>
                          {payment.customer_phone && (
                            <p className="text-xs text-gray-500">{payment.customer_phone}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMethodBadgeColor(payment.method)}`}>
                        {payment.method}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-900">{formatCurrency(payment.amount)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={16} className="text-gray-400" />
                        {formatDate(payment.paymentdate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(payment.order_status || '')}`}>
                        {payment.order_status ? (statusLabels[payment.order_status] || payment.order_status) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleDelete(payment.paymentid)}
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

        {/* Pagination */}
        {filteredPayments.length > 0 && (
          <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between bg-gray-50">
            <div className="text-sm text-gray-600">
              Hiển thị <span className="font-medium">{filteredPayments.length}</span> / <span className="font-medium">{payments.length}</span> thanh toán
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-white transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                Trước
              </button>
              <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-white transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentAdmin;