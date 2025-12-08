import React, { useState, useEffect } from 'react';
import dashboardService, { DashboardStats, TopProduct, LoyalCustomer, CustomDateRange } from '../../api/dashboardService';

type OrderStatus = 'Pending' | 'Processing' | 'Shipping' | 'Completed' | 'Cancelled';
type TimeRange = 'today' | '7days' | 'month' | 'custom';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TimeRange>('7days');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Custom date range state
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date(),
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // State cho dữ liệu
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    newCustomers: 0,
    productsSold: 0,
    revenueChange: 0,
    ordersChange: 0,
    customersChange: 0,
    productsSoldChange: 0,
  });
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [loyalCustomers, setLoyalCustomers] = useState<LoyalCustomer[]>([]);
  const [chartData, setChartData] = useState<{ labels: string[]; data: number[] }>({ labels: [], data: [] });

  // Fetch dữ liệu khi component mount hoặc khi thay đổi tab
  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const dateRange = activeTab === 'custom' ? customDateRange : undefined;

      // Fetch tất cả dữ liệu song song
      const [statsData, topProductsData, loyalCustomersData, chartDataResult] = await Promise.all([
        dashboardService.getStats(activeTab, dateRange),
        dashboardService.getTopProducts(4, activeTab, dateRange), // Top 4 sản phẩm bán chạy theo thời gian
        dashboardService.getLoyalCustomers(10, activeTab, dateRange), // 10 khách hàng thân thiết theo thời gian
        dashboardService.getChartData(activeTab, dateRange),
      ]);

      setStats(statsData);
      setTopProducts(topProductsData);
      setLoyalCustomers(loyalCustomersData);
      setChartData(chartDataResult);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Không thể tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomDateChange = () => {
    if (activeTab === 'custom') {
      fetchDashboardData();
    }
    setShowDatePicker(false);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return 'https://via.placeholder.com/150';

    // Nếu đã là URL đầy đủ, return luôn
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    // Nếu là đường dẫn tương đối, thêm base URL
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    return `${baseUrl}/${imagePath.replace(/^\//, '')}`;
  };

  const getStatusBadge = (status: OrderStatus) => {
    const styles = {
      Pending: 'bg-gray-100 text-gray-800',
      Processing: 'bg-yellow-100 text-yellow-800',
      Shipping: 'bg-blue-100 text-blue-800',
      Completed: 'bg-green-100 text-green-800',
      Cancelled: 'bg-red-100 text-red-800',
    };
    const labels = {
      Pending: 'Chờ xử lý',
      Processing: 'Đang xử lý',
      Shipping: 'Đang giao',
      Completed: 'Hoàn thành',
      Cancelled: 'Đã hủy',
    };
    return (
      <span className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };



  if (loading) {
    return (
      <div className="flex h-screen bg-white items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-white items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          </div>

          {/* Time Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto items-center">
            {(['today', '7days', 'month', 'custom'] as TimeRange[]).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  if (tab === 'custom') {
                    setShowDatePicker(true);
                  }
                }}
                className={`h-9 px-4 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === tab
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-50 border border-gray-300 hover:bg-gray-100 text-gray-700'
                  }`}
              >
                {tab === 'today' && 'Hôm nay'}
                {tab === '7days' && '7 ngày qua'}
                {tab === 'month' && 'Tháng này'}
                {tab === 'custom' && 'Tùy chỉnh'}
              </button>
            ))}
          </div>

          {/* Custom Date Range Picker */}
          {showDatePicker && activeTab === 'custom' && (
            <div className="p-4 bg-white rounded-xl border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Chọn khoảng thời gian</h3>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Từ ngày</label>
                  <input
                    type="date"
                    value={customDateRange.startDate.toISOString().split('T')[0]}
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, startDate: new Date(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
                  <input
                    type="date"
                    value={customDateRange.endDate.toISOString().split('T')[0]}
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, endDate: new Date(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={handleCustomDateChange}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Áp dụng
                </button>
                <button
                  onClick={() => setShowDatePicker(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 focus:outline-none"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-base font-medium text-gray-600">Tổng Doanh Thu</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(stats.totalRevenue)}</p>
              <p className={`text-sm font-medium mt-2 ${stats.revenueChange >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {stats.revenueChange >= 0 ? '+' : ''}{stats.revenueChange.toFixed(1)}%
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-base font-medium text-gray-600">Tổng Đơn Hàng</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalOrders.toLocaleString()}</p>
              <p className={`text-sm font-medium mt-2 ${stats.ordersChange >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {stats.ordersChange >= 0 ? '+' : ''}{stats.ordersChange.toFixed(1)}%
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-base font-medium text-gray-600">Khách Hàng Mới</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.newCustomers.toLocaleString()}</p>
              <p className={`text-sm font-medium mt-2 ${stats.customersChange >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {stats.customersChange >= 0 ? '+' : ''}{stats.customersChange.toFixed(1)}%
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-base font-medium text-gray-600">Sản Phẩm Đã Bán</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.productsSold.toLocaleString()}</p>
              <p className={`text-sm font-medium mt-2 ${stats.productsSoldChange >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {stats.productsSoldChange >= 0 ? '+' : ''}{stats.productsSoldChange.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Chart and Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Doanh Thu Theo Thời Gian</h3>
              <div className="mt-2">
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-sm text-gray-500">
                    {activeTab === 'today' && 'Hôm nay'}
                    {activeTab === '7days' && '7 ngày qua'}
                    {activeTab === 'month' && 'Tháng này'}
                    {activeTab === 'custom' && 'Tùy chỉnh'}
                  </span>
                  <span className={`text-sm font-medium ${stats.revenueChange >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    {stats.revenueChange >= 0 ? '+' : ''}{stats.revenueChange.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-6 h-64">
                {chartData.labels.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    Chưa có dữ liệu biểu đồ
                  </div>
                ) : (
                  <div className="h-full">
                    <svg className="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {/* Render chart based on real data */}
                      {(() => {
                        const maxValue = Math.max(...chartData.data, 1);
                        const points = chartData.data.map((value, index) => {
                          const x = (index / (chartData.data.length - 1 || 1)) * 800;
                          const y = 300 - (value / maxValue) * 250;
                          return `${x},${y}`;
                        }).join(' ');

                        const areaPoints = `0,300 ${points} 800,300`;

                        return (
                          <>
                            <polygon points={areaPoints} fill="url(#gradient)" />
                            <polyline
                              points={points}
                              stroke="#3B82F6"
                              strokeWidth="3"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </>
                        );
                      })()}
                    </svg>
                    {/* Chart labels */}
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                      {chartData.labels.length > 0 && (
                        <>
                          <span>{chartData.labels[0]}</span>
                          {chartData.labels.length > 1 && (
                            <span>{chartData.labels[chartData.labels.length - 1]}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Top Products */}
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Sản Phẩm Bán Chạy</h3>
              <p className="text-xs text-gray-500 mt-1">(Sản phẩm được mua nhiều nhất trong khoảng thời gian)</p>
              <div className="mt-4 space-y-4">
                {topProducts.length === 0 ? (
                  <p className="text-gray-500 text-sm">Chưa có sản phẩm nào đạt ≥1 đơn hàng</p>
                ) : (
                  topProducts.map((product, index) => (
                    <div key={product.productid || index} className="flex items-center gap-4">
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{product.name}</p>
                        <p className="text-xs text-gray-500">Đã bán: {product.sold}</p>
                      </div>
                      <p className="font-semibold text-sm text-gray-900">{formatCurrency(product.revenue)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Loyal Customers Table */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900">Khách Hàng Thân Thiết</h3>
              <p className="text-xs text-gray-500 mt-1">(Khách hàng có ≥1 đơn hàng trong khoảng thời gian)</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-gray-500 uppercase bg-white">
                  <tr>
                    <th className="px-6 py-3 text-left">Avatar</th>
                    <th className="px-6 py-3 text-left">Tên Khách Hàng</th>
                    <th className="px-6 py-3 text-left">Email</th>
                    <th className="px-6 py-3 text-left">Số Đơn Hàng</th>
                    <th className="px-6 py-3 text-left">Tổng Chi Tiêu</th>
                    <th className="px-6 py-3 text-left">Đơn Gần Nhất</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {loyalCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                        Chưa có khách hàng nào đạt ≥1 đơn hàng trong khoảng thời gian này
                      </td>
                    </tr>
                  ) : (
                    loyalCustomers.map((customer) => (
                      <tr key={customer.customerid} className="hover:bg-white">
                        <td className="px-6 py-4">
                          <img
                            src={getImageUrl(customer.avata)}
                            alt={customer.fullname}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150';
                            }}
                          />
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">{customer.fullname}</td>
                        <td className="px-6 py-4 text-gray-700">{customer.email}</td>
                        <td className="px-6 py-4 text-gray-700">{customer.totalOrders}</td>
                        <td className="px-6 py-4 text-gray-700">{formatCurrency(customer.totalSpent)}</td>
                        <td className="px-6 py-4 text-gray-700">{customer.lastOrderDate ? formatDate(customer.lastOrderDate) : 'N/A'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;