import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, MapPin, Phone, Mail, Calendar, CreditCard, Loader2 } from 'lucide-react';
import { orderService } from '../../api/orderService';
import { orderDetailService } from '../../api/orderDetailService';
import { Order } from '../../types/order';
import { OrderDetail as OrderDetailType } from '../../types/orderDetail';

const OrderDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | null>(null);
    const [orderDetails, setOrderDetails] = useState<OrderDetailType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadOrderData();
    }, [id]);

    const loadOrderData = async () => {
        if (!id) {
            setError('Không tìm thấy mã đơn hàng');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError('');

            // Fetch order information
            const orderResponse = await orderService.getOrderById(parseInt(id));
            if (orderResponse.success && orderResponse.data) {
                setOrder(orderResponse.data);

                // Fetch order details
                const detailsResponse = await orderDetailService.getOrderDetailsByOrderId(parseInt(id));
                if (detailsResponse.success && detailsResponse.data) {
                    setOrderDetails(detailsResponse.data);
                }
            } else {
                setError('Không thể tải thông tin đơn hàng');
            }
        } catch (error: any) {
            console.error('Error loading order data:', error);
            setError('Đã xảy ra lỗi khi tải thông tin đơn hàng');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/50';
            case 'processing':
                return 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/50';
            case 'shipping':
                return 'bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/50';
            case 'completed':
                return 'bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/50';
            case 'cancelled':
                return 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/50';
            default:
                return 'bg-gray-500/20 text-gray-600 dark:text-gray-400 border-gray-500/50';
        }
    };

    const getStatusText = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending': return 'Chờ xử lý';
            case 'processing': return 'Đang xử lý';
            case 'shipping': return 'Đang giao hàng';
            case 'completed': return 'Hoàn thành';
            case 'cancelled': return 'Đã hủy';
            default: return status;
        }
    };

    const calculateSubtotal = (detail: OrderDetailType) => {
        return detail.quantity * detail.unitprice;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-green-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Đang tải thông tin đơn hàng...</p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <Package className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 dark:text-red-400 text-lg mb-4">{error || 'Không tìm thấy đơn hàng'}</p>
                    <button
                        onClick={() => navigate('/profile')}
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                        Quay lại trang cá nhân
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => navigate('/profile')}
                        className="flex items-center gap-2 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Quay lại</span>
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold">Chi tiết đơn hàng #{order.orderid}</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Đặt hàng ngày {new Date(order.orderdate).toLocaleDateString('vi-VN')}
                            </p>
                        </div>
                        <span className={`text-sm font-semibold px-4 py-2 rounded-full border ${getStatusColor(order.status)} self-start sm:self-auto`}>
                            {getStatusText(order.status)}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Items */}
                        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Package className="w-5 h-5 text-green-500" />
                                    Sản phẩm đã đặt
                                </h2>
                            </div>

                            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                {orderDetails.length === 0 ? (
                                    <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                                        Không có sản phẩm nào trong đơn hàng này
                                    </div>
                                ) : (
                                    orderDetails.map((detail) => (
                                        <div key={detail.orderdetailid} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-base mb-1">
                                                        {detail.product_name || `Sản phẩm #${detail.productid}`}
                                                    </h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        Đơn vị: {detail.product_unit || 'N/A'}
                                                    </p>
                                                    <div className="flex items-center gap-4 mt-2 text-sm">
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            Đơn giá: <span className="font-medium">{detail.unitprice.toLocaleString('vi-VN')}đ</span>
                                                        </span>
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            Số lượng: <span className="font-medium">x{detail.quantity}</span>
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-lg text-green-600 dark:text-green-400">
                                                        {calculateSubtotal(detail).toLocaleString('vi-VN')}đ
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Order Summary */}
                            <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600 dark:text-gray-400">Tạm tính</span>
                                        <span className="font-medium">{order.totalamount.toLocaleString('vi-VN')}đ</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600 dark:text-gray-400">Phí vận chuyển</span>
                                        <span className="font-medium text-green-600 dark:text-green-400">Miễn phí</span>
                                    </div>
                                    <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-lg">Tổng cộng</span>
                                            <span className="font-bold text-2xl text-green-600 dark:text-green-400">
                                                {order.totalamount.toLocaleString('vi-VN')}đ
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Customer Information */}
                        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                            <h2 className="text-lg font-bold mb-4">Thông tin khách hàng</h2>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Địa chỉ giao hàng</p>
                                        <p className="text-sm mt-1">
                                            {order.customer_address || 'Chưa có thông tin'}
                                            {order.customer_city && `, ${order.customer_city}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Phone className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Số điện thoại</p>
                                        <p className="text-sm mt-1">{order.customer_phone || 'Chưa có thông tin'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Mail className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                                        <p className="text-sm mt-1 break-all">{order.customer_email || 'Chưa có thông tin'}</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Order Information */}
                        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                            <h2 className="text-lg font-bold mb-4">Thông tin đơn hàng</h2>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ngày đặt hàng</p>
                                        <p className="text-sm mt-1">
                                            {new Date(order.orderdate).toLocaleString('vi-VN', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CreditCard className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Phương thức thanh toán</p>
                                        <p className="text-sm mt-1">Thanh toán khi nhận hàng</p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;
