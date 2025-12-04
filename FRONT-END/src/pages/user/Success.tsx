import React, { useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface CartItem {
    productid: number;
    name: string;
    price: number;
    quantity: number;
    imageurl?: string;
}

interface CustomerInfo {
    name: string;
    email: string;
    phone: string;
}

interface OrderData {
    orderId: number;
    orderDate: string;
    totalAmount: number;
    shippingFee: number;
    cartItems: CartItem[];
    customerInfo: CustomerInfo;
    paymentMethod: string;
}

const OrderConfirmation: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const orderData = location.state as OrderData;

    console.log('Success page loaded');
    console.log('Location state:', location.state);
    console.log('Order data:', orderData);

    // Redirect to home if no order data after a brief delay
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!orderData) {
                console.log('No order data found, redirecting to home');
                navigate('/home', { replace: true });
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [orderData, navigate]);

    if (!orderData) {
        console.log('Rendering loading - no order data yet');
        return <div className="min-h-screen flex items-center justify-center">
            <p className="text-gray-900 dark:text-white">Đang tải...</p>
        </div>;
    }

    console.log('Rendering success page with order data');

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const getPaymentMethodText = (method: string) => {
        switch (method) {
            case 'cod':
                return 'Thanh toán khi nhận hàng (COD)';
            case 'bank':
                return 'Chuyển khoản ngân hàng';
            case 'credit-card':
                return 'Thanh toán qua thẻ Tín dụng/Ghi nợ';
            default:
                return 'Thanh toán khi nhận hàng (COD)';
        }
    };

    const subtotal = orderData.totalAmount - orderData.shippingFee;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4 sm:px-6 md:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Success Message */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                        <CheckCircle className="w-10 h-10 text-green-500" />
                    </div>
                    <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight mb-3">
                        Cảm ơn bạn! Đơn hàng đã được xác nhận.
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-base">
                        Chúng tôi đã gửi một email xác nhận đến địa chỉ của bạn.
                    </p>
                </div>

                {/* Order Info */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Mã đơn hàng</p>
                            <p className="text-gray-900 dark:text-white text-sm font-medium">#{orderData.orderId}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Ngày đặt hàng</p>
                            <p className="text-gray-900 dark:text-white text-sm font-medium">{formatDate(orderData.orderDate)}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Tổng thanh toán</p>
                            <p className="text-gray-900 dark:text-white text-lg font-bold">{orderData.totalAmount.toLocaleString('vi-VN')}₫</p>
                        </div>
                    </div>
                </div>

                {/* Order Details */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden mb-8">
                    <h2 className="text-gray-900 dark:text-white text-xl font-bold px-6 pt-5 pb-3">
                        Chi tiết đơn hàng
                    </h2>

                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {orderData.cartItems.map((item) => (
                            <li key={item.productid} className="flex py-6 px-6">
                                <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                                    <img
                                        src={
                                            item.imageurl
                                                ? (item.imageurl.startsWith('http') ? item.imageurl : `http://localhost:5000${item.imageurl}`)
                                                : 'https://via.placeholder.com/96'
                                        }
                                        alt={item.name}
                                        className="h-full w-full object-cover"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.src = 'https://via.placeholder.com/96';
                                        }}
                                    />
                                </div>
                                <div className="ml-4 flex flex-1 flex-col">
                                    <div>
                                        <div className="flex justify-between text-base font-medium text-gray-900 dark:text-white">
                                            <h3>{item.name}</h3>
                                            <p className="ml-4">{(item.price * item.quantity).toLocaleString('vi-VN')}₫</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-1 items-end justify-between text-sm">
                                        <p className="text-gray-500 dark:text-gray-400">Số lượng: {item.quantity}</p>
                                        <p className="text-gray-500 dark:text-gray-400">Đơn giá: {item.price.toLocaleString('vi-VN')}₫</p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {/* Order Summary */}
                    <div className="border-t border-gray-200 dark:border-gray-700 py-6 px-6">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                            <p>Tạm tính</p>
                            <p>{subtotal.toLocaleString('vi-VN')}₫</p>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mt-2">
                            <p>Phí vận chuyển</p>
                            <p>{orderData.shippingFee > 0 ? `${orderData.shippingFee.toLocaleString('vi-VN')}₫` : 'Miễn phí'}</p>
                        </div>
                        <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <p>Tổng cộng</p>
                            <p>{orderData.totalAmount.toLocaleString('vi-VN')}₫</p>
                        </div>
                    </div>
                </div>

                {/* Shipping & Payment Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                            Thông tin khách hàng
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {orderData.customerInfo.name}<br />
                            Email: {orderData.customerInfo.email}<br />
                            Số điện thoại: {orderData.customerInfo.phone}
                        </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                            Phương thức thanh toán
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {getPaymentMethodText(orderData.paymentMethod)}
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
                    <button
                        onClick={() => navigate('/profile')}
                        className="w-full sm:w-auto px-6 h-12 bg-green-500 hover:bg-green-600 text-white text-base font-bold rounded-lg transition-colors"
                    >
                        Xem đơn hàng
                    </button>
                    <button
                        onClick={() => navigate('/product')}
                        className="w-full sm:w-auto px-6 h-12 bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-gray-900 dark:text-white text-base font-bold rounded-lg transition-colors"
                    >
                        Tiếp tục mua sắm
                    </button>
                </div>

                {/* Support Link */}
                <div className="text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Cần hỗ trợ?{' '}
                        <button
                            onClick={() => navigate('/contact')}
                            className="font-medium text-green-500 hover:text-green-600"
                        >
                            Liên hệ chúng tôi
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;