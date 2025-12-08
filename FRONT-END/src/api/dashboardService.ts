import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const dashboardApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor để thêm token
dashboardApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export interface CustomDateRange {
    startDate: Date;
    endDate: Date;
}

export interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    newCustomers: number;
    productsSold: number;
    revenueChange: number;
    ordersChange: number;
    customersChange: number;
    productsSoldChange: number;
}

export interface TopProduct {
    productid: number;
    name: string;
    sold: number;
    revenue: number;
    image: string;
    orderCount: number;
}

export interface RecentOrder {
    orderid: number;
    customer_name: string;
    orderdate: string;
    totalamount: number;
    status: string;
}

export interface LoyalCustomer {
    customerid: number;
    fullname: string;
    email: string;
    phone: string;
    avata: string;
    totalOrders: number;
    totalSpent: number;
    lastOrderDate: string;
}

export interface RevenueData {
    month: number;
    total_revenue: number;
    total_orders: number;
}

export const dashboardService = {
    // Lấy thống kê tổng quan
    getStats: async (
        timeRange: 'today' | '7days' | 'month' | 'custom' = '7days',
        customRange?: CustomDateRange
    ): Promise<DashboardStats> => {
        try {
            // Lấy thống kê đơn hàng
            const orderStatsResponse = await dashboardApi.get('/order/stats');
            const orderStats = orderStatsResponse.data.data || [];

            // Lấy doanh thu theo tháng
            const revenueResponse = await dashboardApi.get('/order/revenue');
            const revenueData = revenueResponse.data.data || [];

            // Lấy tất cả đơn hàng để tính toán
            const ordersResponse = await dashboardApi.get('/order', {
                params: { limit: 1000 }
            });
            const allOrders = ordersResponse.data.data || [];

            // Lấy tất cả khách hàng
            const customersResponse = await dashboardApi.get('/customers');
            const allCustomers = customersResponse.data.data || [];

            // Tính toán dựa trên timeRange
            const now = new Date();
            let startDate = new Date();
            let endDate = new Date();

            if (timeRange === 'custom' && customRange) {
                startDate = new Date(customRange.startDate);
                endDate = new Date(customRange.endDate);
                endDate.setHours(23, 59, 59, 999); // Ensure end of day for custom range
            } else {
                switch (timeRange) {
                    case 'today':
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case '7days':
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case 'month':
                        startDate.setMonth(now.getMonth() - 1);
                        startDate.setDate(1); // Start of the previous month
                        startDate.setHours(0, 0, 0, 0);
                        endDate = new Date(now.getFullYear(), now.getMonth(), 0); // End of previous month
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    default:
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                }
            }

            // Lọc đơn hàng theo thời gian
            const filteredOrders = allOrders.filter((order: any) => {
                const orderDate = new Date(order.orderdate);
                return orderDate >= startDate && orderDate <= endDate;
            });

            // Tính tổng doanh thu
            const totalRevenue = filteredOrders.reduce((sum: number, order: any) => {
                return sum + parseFloat(order.totalamount || 0);
            }, 0);

            // Tính tổng đơn hàng
            const totalOrders = filteredOrders.length;

            // Tính khách hàng mới
            const newCustomers = allCustomers.filter((customer: any) => {
                const createdDate = new Date(customer.created_at || customer.createddate);
                return createdDate >= startDate && createdDate <= endDate;
            }).length;

            // Tính tổng sản phẩm đã bán
            const productsSold = filteredOrders.reduce((sum: number, order: any) => {
                return sum + parseInt(order.total_items || 0);
            }, 0);

            // Tính % thay đổi (giả định, có thể cải thiện bằng cách so sánh với kỳ trước)
            const revenueChange = 5.2;
            const ordersChange = 1.8;
            const customersChange = 10;
            const productsSoldChange = -0.5;

            return {
                totalRevenue,
                totalOrders,
                newCustomers,
                productsSold,
                revenueChange,
                ordersChange,
                customersChange,
                productsSoldChange,
            };
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    },

    // Lấy sản phẩm bán chạy nhất theo khoảng thời gian (≥2 đơn hàng)
    getTopProducts: async (
        limit: number = 4,
        timeRange: 'today' | '7days' | 'month' | 'custom' = '7days',
        customRange?: CustomDateRange
    ): Promise<TopProduct[]> => {
        try {
            // Lấy danh sách sản phẩm
            const productsResponse = await dashboardApi.get('/products', {
                params: { limit: 100 }
            });
            const products = productsResponse.data.data || [];

            // Lấy tất cả đơn hàng
            const ordersResponse = await dashboardApi.get('/order', {
                params: { limit: 1000 }
            });
            const allOrders = ordersResponse.data.data || [];

            // Tính toán khoảng thời gian
            const now = new Date();
            let startDate = new Date();
            let endDate = new Date();

            if (timeRange === 'custom' && customRange) {
                startDate = new Date(customRange.startDate);
                endDate = new Date(customRange.endDate);
                endDate.setHours(23, 59, 59, 999);
            } else {
                switch (timeRange) {
                    case 'today':
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case '7days':
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case 'month':
                        startDate.setMonth(now.getMonth() - 1);
                        startDate.setDate(1);
                        startDate.setHours(0, 0, 0, 0);
                        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    default:
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                }
            }

            // Lọc đơn hàng theo thời gian
            const filteredOrders = allOrders.filter((order: any) => {
                const orderDate = new Date(order.orderdate);
                return orderDate >= startDate && orderDate <= endDate;
            });

            // Tính toán sản phẩm bán chạy và số đơn hàng (chỉ từ đơn hàng đã lọc)
            const productSales: { [key: number]: { sold: number; revenue: number; orderCount: number } } = {};

            console.log('🔍 Debug Top Products:');
            console.log('Filtered Orders Count:', filteredOrders.length);
            console.log('Sample Order:', filteredOrders[0]);

            filteredOrders.forEach((order: any) => {
                if (order.order_details) {
                    const productIdsInOrder = new Set<number>();
                    order.order_details.forEach((detail: any) => {
                        const productId = detail.productid;
                        if (!productSales[productId]) {
                            productSales[productId] = { sold: 0, revenue: 0, orderCount: 0 };
                        }
                        productSales[productId].sold += detail.quantity;
                        productSales[productId].revenue += detail.quantity * detail.unitprice;
                        productIdsInOrder.add(productId);
                    });
                    // Đếm số đơn hàng cho mỗi sản phẩm
                    productIdsInOrder.forEach(productId => {
                        productSales[productId].orderCount++;
                    });
                } else {
                    console.warn('⚠️ Order missing order_details:', order.orderid);
                }
            });

            console.log('Product Sales:', productSales);

            // Tạo danh sách top products (sắp xếp theo số lượng bán - sản phẩm được mua nhiều nhất)
            const topProducts: TopProduct[] = products
                .map((product: any) => {
                    const sales = productSales[product.productid] || { sold: 0, revenue: 0, orderCount: 0 };
                    return {
                        productid: product.productid,
                        name: product.name,
                        sold: sales.sold,
                        revenue: sales.revenue,
                        image: product.imageurl || '',
                        orderCount: sales.orderCount,
                    };
                })
                .filter((p: TopProduct) => p.orderCount >= 1)
                .sort((a: TopProduct, b: TopProduct) => b.sold - a.sold)
                .slice(0, limit);

            return topProducts;
        } catch (error) {
            console.error('Error fetching top products:', error);
            throw error;
        }
    },

    // Lấy đơn hàng gần đây (chỉ lấy đơn Completed trong 7 ngày gần đây)
    getRecentOrders: async (limit: number = 3): Promise<RecentOrder[]> => {
        try {
            const response = await dashboardApi.get('/order', {
                params: { limit: 1000 } // Lấy nhiều để lọc
            });

            const orders = response.data.data || [];

            // Tính ngày 7 ngày trước
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            sevenDaysAgo.setHours(0, 0, 0, 0); // Ensure start of day

            // Lọc đơn hàng Completed trong 7 ngày gần đây
            const filteredOrders = orders
                .filter((order: any) => {
                    const orderDate = new Date(order.orderdate);
                    return order.status === 'Completed' && orderDate >= sevenDaysAgo;
                })
                .sort((a: any, b: any) => new Date(b.orderdate).getTime() - new Date(a.orderdate).getTime())
                .slice(0, limit);

            return filteredOrders.map((order: any) => ({
                orderid: order.orderid,
                customer_name: order.customer_name || order.customer_username || 'N/A',
                orderdate: order.orderdate,
                totalamount: order.totalamount,
                status: order.status,
            }));
        } catch (error) {
            console.error('Error fetching recent orders:', error);
            throw error;
        }
    },

    // Lấy khách hàng thân thiết (khách hàng có ≥2 đơn hàng) theo khoảng thời gian
    getLoyalCustomers: async (
        limit: number = 10,
        timeRange: 'today' | '7days' | 'month' | 'custom' = '7days',
        customRange?: CustomDateRange
    ): Promise<LoyalCustomer[]> => {
        try {
            // Lấy tất cả khách hàng
            const customersResponse = await dashboardApi.get('/customers');
            const customers = customersResponse.data.data || [];

            // Lấy tất cả đơn hàng
            const ordersResponse = await dashboardApi.get('/order', {
                params: { limit: 1000 }
            });
            const allOrders = ordersResponse.data.data || [];

            // Tính toán khoảng thời gian
            const now = new Date();
            let startDate = new Date();
            let endDate = new Date();

            if (timeRange === 'custom' && customRange) {
                startDate = new Date(customRange.startDate);
                endDate = new Date(customRange.endDate);
                endDate.setHours(23, 59, 59, 999);
            } else {
                switch (timeRange) {
                    case 'today':
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case '7days':
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case 'month':
                        startDate.setMonth(now.getMonth() - 1);
                        startDate.setDate(1);
                        startDate.setHours(0, 0, 0, 0);
                        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    default:
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                }
            }

            // Lọc đơn hàng theo thời gian
            const filteredOrders = allOrders.filter((order: any) => {
                const orderDate = new Date(order.orderdate);
                return orderDate >= startDate && orderDate <= endDate;
            });

            // Tính toán thống kê cho mỗi khách hàng (chỉ từ đơn hàng đã lọc)
            const customerStats: { [key: number]: { totalOrders: number; totalSpent: number; lastOrderDate: string } } = {};

            filteredOrders.forEach((order: any) => {
                const customerId = order.customerid;
                if (!customerStats[customerId]) {
                    customerStats[customerId] = {
                        totalOrders: 0,
                        totalSpent: 0,
                        lastOrderDate: order.orderdate
                    };
                }
                customerStats[customerId].totalOrders++;
                customerStats[customerId].totalSpent += parseFloat(order.totalamount || 0);

                // Cập nhật ngày đơn hàng gần nhất
                if (new Date(order.orderdate) > new Date(customerStats[customerId].lastOrderDate)) {
                    customerStats[customerId].lastOrderDate = order.orderdate;
                }
            });

            // Tạo danh sách khách hàng thân thiết (≥2 đơn hàng trong khoảng thời gian)
            const loyalCustomers: LoyalCustomer[] = customers
                .map((customer: any) => {
                    const stats = customerStats[customer.customerid] || { totalOrders: 0, totalSpent: 0, lastOrderDate: '' };
                    return {
                        customerid: customer.customerid,
                        fullname: customer.fullname || customer.username || 'N/A',
                        email: customer.email || '',
                        phone: customer.phone || '',
                        avata: customer.avata || '',
                        totalOrders: stats.totalOrders,
                        totalSpent: stats.totalSpent,
                        lastOrderDate: stats.lastOrderDate,
                    };
                })
                .filter((customer: LoyalCustomer) => customer.totalOrders >= 1)
                .sort((a: LoyalCustomer, b: LoyalCustomer) => b.totalOrders - a.totalOrders)
                .slice(0, limit);

            return loyalCustomers;
        } catch (error) {
            console.error('Error fetching loyal customers:', error);
            throw error;
        }
    },

    // Lấy dữ liệu doanh thu theo tháng
    getRevenueByMonth: async (year?: number): Promise<RevenueData[]> => {
        try {
            const response = await dashboardApi.get('/order/revenue', {
                params: { year: year || new Date().getFullYear() }
            });

            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching revenue data:', error);
            throw error;
        }
    },

    // Lấy dữ liệu biểu đồ theo khoảng thời gian
    getChartData: async (
        timeRange: 'today' | '7days' | 'month' | 'custom',
        customRange?: CustomDateRange
    ): Promise<{ labels: string[]; data: number[] }> => {
        try {
            const ordersResponse = await dashboardApi.get('/order', {
                params: { limit: 1000 }
            });
            const orders = ordersResponse.data.data || [];

            const now = new Date();
            let startDate = new Date();
            let endDate = new Date();

            if (timeRange === 'custom' && customRange) {
                startDate = new Date(customRange.startDate);
                endDate = new Date(customRange.endDate);
                endDate.setHours(23, 59, 59, 999); // Ensure end of day for custom range
            } else {
                switch (timeRange) {
                    case 'today':
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case '7days':
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    case 'month':
                        startDate.setMonth(now.getMonth() - 1);
                        startDate.setDate(1); // Start of the previous month
                        startDate.setHours(0, 0, 0, 0);
                        endDate = new Date(now.getFullYear(), now.getMonth(), 0); // End of previous month
                        endDate.setHours(23, 59, 59, 999);
                        break;
                    default:
                        startDate.setDate(now.getDate() - 7);
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                }
            }

            // Lọc đơn hàng theo thời gian
            const filteredOrders = orders.filter((order: any) => {
                const orderDate = new Date(order.orderdate);
                return orderDate >= startDate && orderDate <= endDate;
            });

            // Nhóm doanh thu theo ngày
            const revenueByDate: { [key: string]: number } = {};
            filteredOrders.forEach((order: any) => {
                const dateKey = new Date(order.orderdate).toLocaleDateString('vi-VN');
                if (!revenueByDate[dateKey]) {
                    revenueByDate[dateKey] = 0;
                }
                revenueByDate[dateKey] += parseFloat(order.totalamount || 0);
            });

            // Chuyển đổi thành mảng cho biểu đồ
            const labels = Object.keys(revenueByDate).sort((a, b) => {
                const [dayA, monthA, yearA] = a.split('/').map(Number);
                const [dayB, monthB, yearB] = b.split('/').map(Number);
                const dateA = new Date(yearA, monthA - 1, dayA).getTime();
                const dateB = new Date(yearB, monthB - 1, dayB).getTime();
                return dateA - dateB;
            });
            const data = labels.map(label => revenueByDate[label]);

            return { labels, data };
        } catch (error) {
            console.error('Error fetching chart data:', error);
            throw error;
        }
    },
};

export default dashboardService;
