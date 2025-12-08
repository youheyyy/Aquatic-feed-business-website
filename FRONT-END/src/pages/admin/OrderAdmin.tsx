import React, { useState, useEffect } from 'react';
import { Trash2, Eye, Search, TrendingUp, Package, DollarSign, ShoppingCart, Printer, Download } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import * as XLSX from 'xlsx';
import orderService from '../../api/orderService';
import orderDetailService from '../../api/orderDetailService';
import { Order, OrderStatus, OrderStats, OrderDetail } from '../../types/order';

const MySwal = withReactContent(Swal);

export default function OrderAdmin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetail[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | ''>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const itemsPerPage = 10;
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printOrder, setPrintOrder] = useState<Order | null>(null);
  const [printQuantity, setPrintQuantity] = useState(1);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const statusColors: Record<OrderStatus, string> = {
    'Pending': 'bg-yellow-100 text-yellow-800',
    'Processing': 'bg-blue-100 text-blue-800',
    'Shipping': 'bg-purple-100 text-purple-800',
    'Completed': 'bg-green-100 text-green-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };

  const statusLabels: Record<OrderStatus, string> = {
    'Pending': 'Chờ xử lý',
    'Processing': 'Đang xử lý',
    'Shipping': 'Đang giao',
    'Completed': 'Hoàn thành',
    'Cancelled': 'Đã hủy'
  };

  useEffect(() => {
    loadOrders();
    loadStats();
  }, [currentPage, filterStatus]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = {
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage,
        ...(filterStatus && { status: filterStatus })
      };
      const response = await orderService.getAllOrders(params);
      if (response.success && response.data) {
        setOrders(response.data);
        setTotalOrders(response.count || 0);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể tải danh sách đơn hàng',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await orderService.getOrderStats();
      console.log('Stats API Response:', response);
      if (response.success && response.data) {
        console.log('Stats Data:', response.data);
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadOrders();
      return;
    }

    setLoading(true);
    try {
      const response = await orderService.searchOrders({
        q: searchQuery,
        ...(filterStatus && { status: filterStatus })
      });
      if (response.success && response.data) {
        setOrders(response.data);
        setTotalOrders(response.data.length);
      }
    } catch (error) {
      console.error('Error searching orders:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể tìm kiếm đơn hàng',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (orderId: number) => {
    try {
      setLoadingDetails(true);

      const orderResponse = await orderService.getOrderById(orderId);
      if (orderResponse.success && orderResponse.data) {
        setSelectedOrder(orderResponse.data);

        const detailsResponse = await orderDetailService.getOrderDetailsByOrderId(orderId);
        if (detailsResponse.success && detailsResponse.data) {
          setOrderDetails(detailsResponse.data);
        } else {
          setOrderDetails(orderResponse.data.order_details || []);
        }

        setShowDetailModal(true);
      }
    } catch (error) {
      console.error('Error loading order detail:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể tải chi tiết đơn hàng',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatus: OrderStatus) => {
    const result = await MySwal.fire({
      title: 'Xác nhận thay đổi',
      html: `Bạn có chắc muốn thay đổi trạng thái đơn hàng <b>#${orderId}</b> thành <b>${statusLabels[newStatus]}</b>?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await orderService.updateOrderStatus(orderId, { status: newStatus });
      if (response.success) {
        let successMessage = response.message || 'Cập nhật trạng thái thành công';

        if ('payment' in response && (response as any).payment) {
          console.log('Payment created:', (response as any).payment);
          successMessage += '<br><small class="text-green-600">✓ Đã tạo thanh toán tự động</small>';
        }

        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          html: successMessage,
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });

        loadOrders();
        loadStats();
        if (showDetailModal && selectedOrder?.orderid === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể cập nhật trạng thái',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      html: `Bạn có chắc muốn xóa đơn hàng <b>#${orderId}</b>?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await orderService.deleteOrder(orderId);
      if (response.success) {
        await MySwal.fire({
          icon: 'success',
          title: 'Đã xóa!',
          text: 'Xóa đơn hàng thành công',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        loadOrders();
        loadStats();
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể xóa đơn hàng',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleOpenPrintModal = async (order: Order) => {
    try {
      setLoadingDetails(true);
      const detailsResponse = await orderDetailService.getOrderDetailsByOrderId(order.orderid);
      if (detailsResponse.success && detailsResponse.data) {
        setPrintOrder({ ...order, order_details: detailsResponse.data } as any);
      } else {
        setPrintOrder(order);
      }
      setPrintQuantity(1);
      setShowPrintModal(true);
    } catch (error) {
      console.error('Error loading order details for print:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể tải thông tin đơn hàng',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handlePrintInvoice = () => {
    setIsPrinting(true);
    setShowPrintModal(false);

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        setIsPrinting(false);
        setPrintOrder(null);
      }, 100);
    }, 100);
  };

  const handleExportToExcel = async () => {
    try {
      setIsExporting(true);

      // Fetch all completed orders without pagination
      const response = await orderService.getAllOrders({
        status: 'Completed',
        limit: 1000, // Get all completed orders
        offset: 0
      });

      if (!response.success || !response.data || response.data.length === 0) {
        MySwal.fire({
          icon: 'info',
          title: 'Thông báo',
          text: 'Không có đơn hàng hoàn thành nào để xuất',
          confirmButtonColor: '#3b82f6'
        });
        return;
      }

      const completedOrders = response.data;
      const excelData: any[] = [];

      // Fetch details for each order and build Excel data
      for (const order of completedOrders) {
        try {
          const detailsResponse = await orderDetailService.getOrderDetailsByOrderId(order.orderid);
          const details = detailsResponse.success && detailsResponse.data ? detailsResponse.data : [];

          if (details.length === 0) {
            // If no details, add order info only
            excelData.push({
              'Mã ĐH': `#${order.orderid}`,
              'Ngày Đặt': new Date(order.orderdate).toLocaleDateString('vi-VN'),
              'Trạng Thái': statusLabels[order.status],
              'Tên Khách Hàng': order.customer_name || 'N/A',
              'Email': order.customer_email || 'N/A',
              'SĐT': order.customer_phone || 'N/A',
              'Địa Chỉ': order.customer_address || 'N/A',
              'Thành Phố': order.customer_city || 'N/A',
              'Tên Sản Phẩm': '',
              'Đơn Vị': '',
              'Số Lượng': '',
              'Đơn Giá': '',
              'Thành Tiền': '',
              'Tổng Đơn Hàng': order.totalamount
            });
          } else {
            // Add one row per product
            details.forEach((detail) => {
              excelData.push({
                'Mã ĐH': `#${order.orderid}`,
                'Ngày Đặt': new Date(order.orderdate).toLocaleDateString('vi-VN'),
                'Trạng Thái': statusLabels[order.status],
                'Tên Khách Hàng': order.customer_name || 'N/A',
                'Email': order.customer_email || 'N/A',
                'SĐT': order.customer_phone || 'N/A',
                'Địa Chỉ': order.customer_address || 'N/A',
                'Thành Phố': order.customer_city || 'N/A',
                'Tên Sản Phẩm': detail.product_name || `Product #${detail.productid}`,
                'Đơn Vị': detail.product_unit || '-',
                'Số Lượng': detail.quantity,
                'Đơn Giá': detail.unitprice,
                'Thành Tiền': detail.total_price || (detail as any).subtotal || detail.quantity * detail.unitprice,
                'Tổng Đơn Hàng': order.totalamount
              });
            });
          }
        } catch (error) {
          console.error(`Error fetching details for order ${order.orderid}:`, error);
          // Add order without details if error occurs
          excelData.push({
            'Mã ĐH': `#${order.orderid}`,
            'Ngày Đặt': new Date(order.orderdate).toLocaleDateString('vi-VN'),
            'Trạng Thái': statusLabels[order.status],
            'Tên Khách Hàng': order.customer_name || 'N/A',
            'Email': order.customer_email || 'N/A',
            'SĐT': order.customer_phone || 'N/A',
            'Địa Chỉ': order.customer_address || 'N/A',
            'Thành Phố': order.customer_city || 'N/A',
            'Tên Sản Phẩm': 'Lỗi tải chi tiết',
            'Đơn Vị': '',
            'Số Lượng': '',
            'Đơn Giá': '',
            'Thành Tiền': '',
            'Tổng Đơn Hàng': order.totalamount
          });
        }
      }

      // Create worksheet and workbook
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Đơn Hàng Hoàn Thành');

      // Set column widths for better readability
      const columnWidths = [
        { wch: 10 },  // Mã ĐH
        { wch: 12 },  // Ngày Đặt
        { wch: 12 },  // Trạng Thái
        { wch: 20 },  // Tên Khách Hàng
        { wch: 25 },  // Email
        { wch: 12 },  // SĐT
        { wch: 30 },  // Địa Chỉ
        { wch: 15 },  // Thành Phố
        { wch: 25 },  // Tên Sản Phẩm
        { wch: 10 },  // Đơn Vị
        { wch: 10 },  // Số Lượng
        { wch: 12 },  // Đơn Giá
        { wch: 12 },  // Thành Tiền
        { wch: 15 }   // Tổng Đơn Hàng
      ];
      worksheet['!cols'] = columnWidths;

      // Generate filename with current date
      const today = new Date();
      const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
      const filename = `Don_Hang_Hoan_Thanh_${dateStr}.xlsx`;

      // Export file
      XLSX.writeFile(workbook, filename);

      MySwal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: `Đã xuất ${completedOrders.length} đơn hàng hoàn thành`,
        confirmButtonColor: '#3b82f6',
        timer: 2000,
        timerProgressBar: true
      });
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể xuất file Excel',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (isNaN(amount) || !isFinite(amount)) {
      return '0 ₫';
    }
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalPages = Math.ceil(totalOrders / itemsPerPage);

  const getTotalStats = () => {
    if (!stats || stats.length === 0) {
      return { count: 0, revenue: 0 };
    }

    const total = stats.reduce((acc, stat) => {
      const count = Number(stat.count) || 0;
      const revenue = Number(stat.total_revenue) || 0;

      return {
        count: acc.count + count,
        revenue: acc.revenue + revenue
      };
    }, { count: 0, revenue: 0 });

    console.log('Calculated Total Stats:', total);
    return total;
  };

  const totalStats = getTotalStats();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản Lý Đơn Hàng</h1>
          <p className="text-gray-600">Quản lý và theo dõi tất cả đơn hàng</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tổng Đơn Hàng</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.count}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tổng Doanh Thu</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalStats.revenue)}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Chờ Xử Lý</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.find(s => s.status === 'Pending')?.count || 0}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Package className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Giá Trị TB</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalStats.count > 0 ? formatCurrency(totalStats.revenue / totalStats.count) : formatCurrency(0)}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Tìm kiếm đơn hàng (tên khách hàng)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value as OrderStatus | '');
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="Pending">Chờ xử lý</option>
              <option value="Processing">Đang xử lý</option>
              <option value="Shipping">Đang giao</option>
              <option value="Completed">Hoàn thành</option>
              <option value="Cancelled">Đã hủy</option>
            </select>

            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Tìm kiếm
            </button>
          </div>
        </div>
        <button
          onClick={handleExportToExcel}
          disabled={isExporting}
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          title="Xuất danh sách đơn hàng hoàn thành ra Excel"
        >
          {isExporting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Đang xuất...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Xuất Excel</span>
            </>
          )}
        </button>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã ĐH
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khách Hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày Đặt
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tổng Tiền
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng Thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao Tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3">Đang tải...</span>
                      </div>
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      Không có đơn hàng nào
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.orderid} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{order.orderid}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {order.customer_name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.customer_email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(order.orderdate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(order.totalamount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateStatus(order.orderid, e.target.value as OrderStatus)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer border-0 ${statusColors[order.status]}`}
                          style={{
                            appearance: 'none',
                            WebkitAppearance: 'none',
                            MozAppearance: 'none',
                            backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'currentColor\' d=\'M6 9L1 4h10z\'/%3E%3C/svg%3E")',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'right 0.5rem center',
                            paddingRight: '1.5rem'
                          }}
                        >
                          <option value="Pending">Chờ xử lý</option>
                          <option value="Processing">Đang xử lý</option>
                          <option value="Shipping">Đang giao</option>
                          <option value="Completed">Hoàn thành</option>
                          <option value="Cancelled">Đã hủy</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleViewDetail(order.orderid)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleOpenPrintModal(order)}
                            className="text-green-600 hover:text-green-900"
                            title="In hóa đơn"
                          >
                            <Printer className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.orderid)}
                            className="text-red-600 hover:text-red-900"
                            title="Xóa"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="text-sm text-gray-700">
                Hiển thị {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalOrders)} trong tổng số {totalOrders} đơn hàng
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Trước
                </button>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-4 py-2 border rounded-lg ${currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-300 hover:bg-gray-100'
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>

        {showDetailModal && selectedOrder && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowDetailModal(false)}>
            <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '900px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Chi Tiết Đơn Hàng #{selectedOrder.orderid}</h2>
                  <span style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: 600,
                    backgroundColor: selectedOrder.status === 'Completed' ? '#dcfce7' : selectedOrder.status === 'Pending' ? '#fef3c7' : selectedOrder.status === 'Processing' ? '#dbeafe' : selectedOrder.status === 'Shipping' ? '#f3e8ff' : '#fee2e2',
                    color: selectedOrder.status === 'Completed' ? '#166534' : selectedOrder.status === 'Pending' ? '#854d0e' : selectedOrder.status === 'Processing' ? '#1e3a8a' : selectedOrder.status === 'Shipping' ? '#581c87' : '#991b1b'
                  }}>
                    {selectedOrder.status}
                  </span>
                </div>
                <button onClick={() => setShowDetailModal(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="#6b7280" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                {/* Customer Info */}
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Thông Tin Khách Hàng</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Tên khách hàng</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedOrder.customer_name || 'N/A'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Email</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedOrder.customer_email || 'N/A'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Số điện thoại</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedOrder.customer_phone || 'N/A'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Thành phố</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedOrder.customer_city || 'N/A'}</div>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Địa chỉ</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{selectedOrder.customer_address || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Order Info */}
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Thông Tin Đơn Hàng</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Ngày đặt hàng</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{formatDate(selectedOrder.orderdate)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Tổng số mặt hàng</div>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{orderDetails.length || selectedOrder.total_items || 0}</div>
                    </div>
                  </div>
                </div>

                {/* Order Details */}
                {loadingDetails ? (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '32px 0' }}>
                    <div style={{ width: '32px', height: '32px', border: '2px solid #e5e7eb', borderTop: '2px solid #2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <span style={{ marginLeft: '12px', color: '#6b7280' }}>Đang tải chi tiết...</span>
                  </div>
                ) : orderDetails && orderDetails.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Chi Tiết Sản Phẩm</h3>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f9fafb' }}>
                          <tr>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sản phẩm</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Đơn vị</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Số lượng</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Đơn giá</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Thành tiền</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderDetails.map((detail, index) => (
                            <tr key={index} style={{ borderTop: index > 0 ? '1px solid #e5e7eb' : 'none' }}>
                              <td style={{ padding: '12px 16px' }}>
                                <div style={{ fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>
                                  {detail.product_name || `Product #${detail.productid}`}
                                </div>
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>
                                {detail.product_unit || '-'}
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', color: '#1f2937' }}>
                                {detail.quantity}
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', color: '#1f2937' }}>
                                {formatCurrency(detail.unitprice)}
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>
                                {formatCurrency(detail.total_price || detail.subtotal || detail.quantity * detail.unitprice)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Total */}
                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '18px', fontWeight: 600, color: '#1f2937' }}>Tổng cộng:</span>
                    <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb' }}>
                      {formatCurrency(selectedOrder.totalamount)}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px', marginTop: '20px' }}>
                <button onClick={() => setShowDetailModal(false)}
                  style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}


        {showPrintModal && printOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">In Hóa Đơn</h2>
              </div>

              <div className="p-6">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Đơn hàng: <span className="font-semibold">#{printOrder.orderid}</span></p>
                  <p className="text-sm text-gray-600 mb-4">Khách hàng: <span className="font-semibold">{printOrder.customer_name}</span></p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số lượng hóa đơn cần in
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={printQuantity}
                    onChange={(e) => setPrintQuantity(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">Tối đa 10 bản</p>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowPrintModal(false);
                    setPrintOrder(null);
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Hủy
                </button>
                <button
                  onClick={handlePrintInvoice}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  In Hóa Đơn
                </button>
              </div>
            </div>
          </div>
        )}

        {isPrinting && printOrder && (
          <div className="print-only">
            {
              Array.from({ length: printQuantity }, (_, index) => {
                // Calculate subtotal, VAT, shipping, and total
                const subtotal = printOrder.totalamount / 1.08; // Reverse calculate assuming 8% VAT included
                const vat = subtotal * 0.08;
                const shipping = 0; // You can add shipping calculation logic here
                return (
                  <div key={index} className="invoice-page" style={{ pageBreakAfter: index < printQuantity - 1 ? 'always' : 'auto' }}>
                    <main className="flex flex-col gap-8 bg-white p-6 sm:p-8 md:p-12">
                      {/* Header: Logo and Company Info */}
                      <header className="flex flex-col sm:flex-row items-start justify-between gap-8 border-b border-gray-200 pb-8">
                        <div className="flex items-center gap-4">
                          <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-green-100">
                            <div className="flex h-24 w-24 items-center justify-center rounded-lg overflow-hidden bg-white border border-gray-200">
                              <img src="/test.png" alt="Logo Công ty" className="w-full h-full object-contain" />
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <h2 className="text-xl font-bold text-gray-900">Công ty TNHH Thức Ăn Thủy Sản LTV</h2>
                            <p className="text-sm text-gray-500">Chất lượng tạo nên thương hiệu</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-right">
                          <p className="font-medium text-gray-600">Địa chỉ:</p>
                          <p className="text-gray-800">Số 123, Đường XYZ, P. An Hải, Q. Sơn Trà, TP. Đà Nẵng</p>
                          <p className="font-medium text-gray-600">SĐT:</p>
                          <p className="text-gray-800">0236 3 888 999</p>
                          <p className="font-medium text-gray-600">MST:</p>
                          <p className="text-gray-800">0123456789</p>
                        </div>
                      </header>
                      {/* Invoice Details and Customer Info */}
                      <section className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="flex flex-col">
                          <p className="text-gray-900 text-4xl font-black leading-tight tracking-tight">HÓA ĐƠN BÁN HÀNG</p>
                          <div className="mt-4">
                            <div className="flex justify-between gap-x-6 py-1">
                              <p className="text-gray-500 text-sm font-normal">Số hóa đơn:</p>
                              <p className="text-gray-800 text-sm font-medium text-right">HD{String(printOrder.orderid).padStart(7, '0')}</p>
                            </div>
                            <div className="flex justify-between gap-x-6 py-1">
                              <p className="text-gray-500 text-sm font-normal">Ngày lập:</p>
                              <p className="text-gray-800 text-sm font-medium text-right">{new Date(printOrder.orderdate).toLocaleDateString('vi-VN')}</p>
                            </div>
                            {printQuantity > 1 && (
                              <div className="flex justify-between gap-x-6 py-1">
                                <p className="text-gray-500 text-sm font-normal">Bản sao:</p>
                                <p className="text-gray-800 text-sm font-medium text-right">{index + 1}/{printQuantity}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h3 className="font-bold text-gray-800 mb-2">Thông tin khách hàng:</h3>
                          <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                            <p className="text-gray-500 text-sm">Khách hàng:</p>
                            <p className="text-gray-900 text-sm font-semibold">{printOrder.customer_name || 'N/A'}</p>
                            <p className="text-gray-500 text-sm">Điện thoại:</p>
                            <p className="text-gray-900 text-sm">{printOrder.customer_phone || 'N/A'}</p>
                            <p className="text-gray-500 text-sm">Email:</p>
                            <p className="text-gray-900 text-sm">{printOrder.customer_email || 'N/A'}</p>
                            <p className="text-gray-500 text-sm">Địa chỉ giao:</p>
                            <p className="text-gray-900 text-sm">{printOrder.customer_address || 'N/A'}, {printOrder.customer_city || ''}</p>
                          </div>
                        </div>
                      </section>
                      {/* Products Table */}
                      <section className="flex flex-col">
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-100">
                              <tr>
                                <th className="py-3 px-4 text-left font-semibold text-gray-600 w-12">STT</th>
                                <th className="py-3 px-4 text-left font-semibold text-gray-600">Tên Sản Phẩm</th>
                                <th className="py-3 px-4 text-center font-semibold text-gray-600">Đơn Vị</th>
                                <th className="py-3 px-4 text-right font-semibold text-gray-600">Số Lượng</th>
                                <th className="py-3 px-4 text-right font-semibold text-gray-600">Đơn Giá</th>
                                <th className="py-3 px-4 text-right font-semibold text-gray-600">Thành Tiền</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {((printOrder as any).order_details || []).map((detail: OrderDetail, idx: number) => (
                                <tr key={idx} className="text-gray-800">
                                  <td className="py-3 px-4 text-center">{idx + 1}</td>
                                  <td className="py-3 px-4 font-medium">{detail.product_name || `Product #${detail.productid}`}</td>
                                  <td className="py-3 px-4 text-center">{detail.product_unit || '-'}</td>
                                  <td className="py-3 px-4 text-right">{detail.quantity}</td>
                                  <td className="py-3 px-4 text-right">{formatCurrency(detail.unitprice)}</td>
                                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(detail.total_price || detail.subtotal || detail.quantity * detail.unitprice)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                      {/* Summary */}
                      <section className="flex flex-col items-end gap-4">
                        <div className="w-full max-w-sm">
                          <div className="flex justify-between py-2 border-b border-gray-200">
                            <span className="text-gray-600">Cộng tiền hàng:</span>
                            <span className="font-medium text-gray-800">{formatCurrency(subtotal)}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-gray-200">
                            <span className="text-gray-600">Thuế VAT (8%):</span>
                            <span className="font-medium text-gray-800">{formatCurrency(vat)}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-gray-200">
                            <span className="text-gray-600">Phí vận chuyển:</span>
                            <span className="font-medium text-gray-800">{formatCurrency(shipping)}</span>
                          </div>
                          <div className="flex justify-between py-3 mt-2 bg-green-100 px-4 rounded-lg">
                            <span className="text-lg font-bold text-gray-900">Tổng thanh toán:</span>
                            <span className="text-lg font-extrabold text-green-600">{formatCurrency(printOrder.totalamount)}</span>
                          </div>
                        </div>
                      </section>
                      {/* Footer Notes */}
                      <footer className="border-t border-gray-200 pt-6 mt-4">
                        <p className="text-sm text-gray-500 text-center">Cảm ơn quý khách đã tin tưởng và sử dụng sản phẩm của chúng tôi!</p>
                        <p className="text-xs text-gray-400 text-center mt-1">Vui lòng kiểm tra hàng hóa trước khi thanh toán. Hóa đơn được tạo tự động từ hệ thống.</p>
                      </footer>
                    </main>
                  </div>
                );
              })
            }

          </div>
        )}

        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-only, .print-only * {
              visibility: visible;
            }
            .print-only {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .invoice-page {
              width: 100%;
              background: white;
            }
          }
          @media screen {
            .print-only {
              display: none;
            }
          }
        `}</style>
      </div>
    </div>
  );
}