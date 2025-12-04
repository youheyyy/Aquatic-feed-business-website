import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Truck, Building2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { orderService } from '../../api/orderService';
import { customerService } from '../../api/customerService';
import { QRCodeSVG } from 'qrcode.react';

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, totalAmount, clearCart } = useCart();
    const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isNavigating = useRef(false);

    // Shipping address state
    const [shippingAddress, setShippingAddress] = useState('');
    const [shippingCity, setShippingCity] = useState('');
    const [shippingPhone, setShippingPhone] = useState('');

    // QR Modal state
    const [showQRModal, setShowQRModal] = useState(false);
    const [orderDataForQR, setOrderDataForQR] = useState<any>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập để tiếp tục mua hàng');
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        // Don't redirect if we're navigating to success page
        if (cartItems.length === 0 && isAuthenticated && !isNavigating.current) {
            navigate('/product');
        }
    }, [cartItems, isAuthenticated, navigate]);

    const handlePaymentChange = (method: string) => {
        setPaymentMethod(method);
    };

    const shippingFee = 50000;
    const finalTotal = totalAmount + shippingFee;

    const handlePlaceOrder = async () => {
        if (!user || !isAuthenticated) {
            alert('Vui lòng đăng nhập để tiếp tục');
            navigate('/login');
            return;
        }

        if (cartItems.length === 0) {
            return;
        }

        // Validate shipping address
        if (!shippingAddress.trim() || !shippingCity.trim() || !shippingPhone.trim()) {
            setError('Vui lòng điền đầy đủ thông tin địa chỉ giao hàng');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            let customerId: number;

            try {
                const customerResponse = await customerService.getCustomerByUserId(user.userId);

                if (customerResponse.success && customerResponse.data) {
                    customerId = customerResponse.data.customerid;

                    // Update customer address
                    await customerService.updateCustomer(customerId, {
                        fullName: user.username,
                        address: shippingAddress,
                        city: shippingCity
                    });
                } else {
                    const newCustomerData = {
                        userId: user.userId,
                        fullName: user.username,
                        address: shippingAddress,
                        city: shippingCity
                    };

                    const createCustomerResponse = await customerService.createCustomer(newCustomerData);

                    if (createCustomerResponse.success && createCustomerResponse.data) {
                        customerId = createCustomerResponse.data.customerid;
                    } else {
                        throw new Error('Không thể tạo thông tin khách hàng');
                    }
                }
            } catch (customerError: any) {
                if (customerError.response?.status === 404) {
                    const newCustomerData = {
                        userId: user.userId,
                        fullName: user.username,
                        address: shippingAddress,
                        city: shippingCity
                    };

                    const createCustomerResponse = await customerService.createCustomer(newCustomerData);

                    if (createCustomerResponse.success && createCustomerResponse.data) {
                        customerId = createCustomerResponse.data.customerid;
                    } else {
                        throw new Error('Không thể tạo thông tin khách hàng');
                    }
                } else {
                    throw customerError;
                }
            }

            const orderPayload = {
                customerid: customerId,
                orderdate: new Date().toISOString(),
                status: 'Pending' as const,
                paymentMethod: paymentMethod,
                orderDetails: cartItems.map(item => ({
                    productid: item.productid,
                    quantity: item.quantity,
                    unitprice: item.price
                }))
            };

            console.log('Creating order with payload:', orderPayload);
            const response = await orderService.createOrder(orderPayload);
            console.log('Order creation response:', response);

            if (response.success) {
                console.log('Order created successfully, order ID:', response.data?.orderid);

                // Prepare order data for success page
                const successData = {
                    orderId: response.data?.orderid,
                    orderDate: new Date().toISOString(),
                    totalAmount: finalTotal,
                    shippingFee: shippingFee,
                    cartItems: cartItems,
                    customerInfo: {
                        name: user.username,
                        email: user.email,
                        phone: shippingPhone,
                        address: shippingAddress,
                        city: shippingCity
                    },
                    paymentMethod: paymentMethod
                };

                console.log('Navigating to success page with data:', successData);

                // Set flag to prevent redirect
                isNavigating.current = true;

                // If payment method is bank transfer, show QR modal
                if (paymentMethod === 'bank') {
                    console.log('Setting QR modal to show with data:', successData);
                    setOrderDataForQR(successData);
                    setShowQRModal(true);
                } else {
                    // Navigate to success page FIRST
                    navigate('/success', {
                        state: successData,
                        replace: true
                    });

                    // Clear cart AFTER navigation with a small delay
                    setTimeout(() => {
                        clearCart();
                    }, 200);
                }
            } else {
                console.error('Order creation failed:', response.message);
                throw new Error(response.message || 'Đặt hàng thất bại');
            }
        } catch (err: any) {
            console.error('Error creating order:', err);
            setError(err.response?.data?.message || err.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleQRConfirm = () => {
        if (orderDataForQR) {
            // Navigate to success page
            navigate('/success', {
                state: orderDataForQR,
                replace: true
            });

            // Clear cart AFTER navigation with a small delay
            setTimeout(() => {
                clearCart();
                setShowQRModal(false);
                setOrderDataForQR(null);
            }, 200);
        }
    };

    const handleQRCancel = () => {
        setShowQRModal(false);
        setOrderDataForQR(null);
        isNavigating.current = false;
    };

    // Generate QR code content
    const generateQRContent = () => {
        if (!orderDataForQR) return '';

        const bankInfo = {
            bank: 'Vietcombank',
            accountNumber: '0793924576',
            accountName: 'LY THANH VINH',
            amount: orderDataForQR.totalAmount,
            description: `DH${orderDataForQR.orderId}`
        };

        // Simple format for QR code
        return `Bank: ${bankInfo.bank}\nSTK: ${bankInfo.accountNumber}\nChu TK: ${bankInfo.accountName}\nSo tien: ${bankInfo.amount.toLocaleString('vi-VN')} VND\nNoi dung: ${bankInfo.description}`;
    };

    if (!isAuthenticated || (cartItems.length === 0 && !isNavigating.current)) {
        return null;
    }

    console.log('Checkout render - showQRModal:', showQRModal, 'orderDataForQR:', orderDataForQR);

    return (
        <>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-4 py-8 lg:py-16">
                    <div className="flex flex-col gap-8">
                        <div className="w-full">
                            <div className="flex items-center justify-center text-sm font-medium text-gray-500 dark:text-gray-400">
                                <span className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs">1</span>
                                    Thông tin giao hàng
                                </span>
                                <div className="mx-4 h-0.5 w-16 sm:w-24 bg-gray-200 dark:bg-gray-700"></div>
                                <span className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 border-2 border-blue-600 dark:border-blue-400 text-xs">2</span>
                                    Thanh toán
                                </span>
                                <div className="mx-4 h-0.5 w-16 sm:w-24 bg-gray-200 dark:bg-gray-700"></div>
                                <span className="flex items-center gap-2">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-xs">3</span>
                                    Hoàn tất
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-8 xl:gap-12">
                            <div className="w-full lg:w-3/5 space-y-8">
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Thông tin nhận hàng</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Họ và tên</p>
                                            <p className="text-base text-gray-900 dark:text-white mt-1">{user?.username || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</p>
                                            <p className="text-base text-gray-900 dark:text-white mt-1">{user?.email || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Địa chỉ giao hàng</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Số điện thoại <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="tel"
                                                value={shippingPhone}
                                                onChange={(e) => setShippingPhone(e.target.value)}
                                                placeholder="Nhập số điện thoại"
                                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Địa chỉ <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={shippingAddress}
                                                onChange={(e) => setShippingAddress(e.target.value)}
                                                placeholder="Số nhà, tên đường"
                                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Thành phố <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={shippingCity}
                                                onChange={(e) => setShippingCity(e.target.value)}
                                                placeholder="Thành phố/Tỉnh"
                                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Chọn phương thức thanh toán</h2>
                                    <div className="space-y-4">
                                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === 'cod'
                                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                                            : 'border-gray-300 dark:border-gray-700 hover:border-blue-500'
                                            }`}>
                                            <input
                                                checked={paymentMethod === 'cod'}
                                                onChange={() => handlePaymentChange('cod')}
                                                className="h-5 w-5 text-blue-600 focus:ring-blue-500"
                                                name="payment-method"
                                                type="radio"
                                            />
                                            <div className="ml-4 flex-1">
                                                <p className="font-semibold text-gray-800 dark:text-gray-100">Thanh toán khi nhận hàng (COD)</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Trả tiền mặt khi shipper giao hàng.</p>
                                            </div>
                                            <Truck className="text-blue-600" size={24} />
                                        </label>

                                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === 'bank'
                                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                                            : 'border-gray-300 dark:border-gray-700 hover:border-blue-500'
                                            }`}>
                                            <input
                                                checked={paymentMethod === 'bank'}
                                                onChange={() => handlePaymentChange('bank')}
                                                className="h-5 w-5 text-blue-600 focus:ring-blue-500"
                                                name="payment-method"
                                                type="radio"
                                            />
                                            <div className="ml-4 flex-1">
                                                <p className="font-semibold text-gray-800 dark:text-gray-100">Chuyển khoản ngân hàng</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Bạn sẽ nhận được thông tin chuyển khoản sau khi đặt hàng.</p>
                                            </div>
                                            <Building2 className="text-gray-500" size={24} />
                                        </label>

                                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === 'credit-card'
                                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                                            : 'border-gray-300 dark:border-gray-700 hover:border-blue-500'
                                            }`}>
                                            <input
                                                checked={paymentMethod === 'credit-card'}
                                                onChange={() => handlePaymentChange('credit-card')}
                                                className="h-5 w-5 text-blue-600 focus:ring-blue-500"
                                                name="payment-method"
                                                type="radio"
                                            />
                                            <div className="ml-4 flex-1">
                                                <p className="font-semibold text-gray-800 dark:text-gray-100">Thanh toán qua thẻ Tín dụng/Ghi nợ</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">An toàn và bảo mật.</p>
                                            </div>
                                            <CreditCard className="text-gray-500" size={24} />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="w-full lg:w-2/5">
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 lg:sticky lg:top-8">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Đơn hàng của bạn</h2>

                                    <div className="space-y-4 max-h-96 overflow-y-auto">
                                        {cartItems.map((item) => (
                                            <div key={item.productid} className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-4">
                                                    <img
                                                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                                                        alt={item.name}
                                                        src={
                                                            item.imageurl
                                                                ? (item.imageurl.startsWith('http') ? item.imageurl : `http://localhost:5000${item.imageurl}`)
                                                                : 'https://via.placeholder.com/64'
                                                        }
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            target.src = 'https://via.placeholder.com/64';
                                                        }}
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{item.name}</p>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">Số lượng: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                                    {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="border-t border-gray-200 dark:border-gray-700 my-6"></div>

                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between">
                                            <p className="text-gray-500 dark:text-gray-400">Tạm tính</p>
                                            <p className="font-medium text-gray-800 dark:text-gray-100">{totalAmount.toLocaleString('vi-VN')}₫</p>
                                        </div>
                                        <div className="flex justify-between">
                                            <p className="text-gray-500 dark:text-gray-400">Phí vận chuyển</p>
                                            <p className="font-medium text-gray-800 dark:text-gray-100">{shippingFee.toLocaleString('vi-VN')}₫</p>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 dark:border-gray-700 my-6"></div>

                                    <div className="flex justify-between">
                                        <p className="text-lg font-bold text-gray-900 dark:text-white">Tổng cộng</p>
                                        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{finalTotal.toLocaleString('vi-VN')}₫</p>
                                    </div>

                                    {error && (
                                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={handlePlaceOrder}
                                        disabled={loading}
                                        className="flex w-full mt-8 py-4 items-center justify-center gap-2 rounded-xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Lock size={20} />
                                        {loading ? 'Đang xử lý...' : 'Hoàn tất đơn hàng'}
                                    </button>
                                    <div className="flex justify-center items-center gap-2 mt-4">
                                        <ShieldCheck className="text-green-500" size={16} />
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Thanh toán an toàn được chứng nhận SSL</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* QR Code Modal - Rendered at root level */}
            {
                showQRModal && orderDataForQR && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
                            {/* Close button */}
                            <button
                                onClick={handleQRCancel}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                            >
                                <X size={24} />
                            </button>

                            {/* Header */}
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                    Quét mã QR để thanh toán
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Sử dụng ứng dụng ngân hàng để quét mã QR
                                </p>
                            </div>

                            {/* QR Code */}
                            <div className="flex justify-center mb-6 p-6 bg-white rounded-xl">
                                <img
                                    src="/mbbank.jpg"
                                    alt="QR Code Ngân hàng"
                                    className="w-[200px] h-[200px]"
                                />
                            </div>

                            {/* Bank Information */}
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-6 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Ngân hàng:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">MB Bank</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Số tài khoản:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">0793924576</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Chủ tài khoản:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">LÝ THÀNH VINH</span>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-600 pt-3 mt-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Số tiền:</span>
                                        <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                            {orderDataForQR.totalAmount.toLocaleString('vi-VN')}₫
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Nội dung:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        DH{orderDataForQR.orderId}
                                    </span>
                                </div>
                            </div>

                            {/* Note */}
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 mb-6">
                                <p className="text-xs text-yellow-800 dark:text-yellow-200">
                                    <strong>Lưu ý:</strong> Vui lòng chuyển khoản đúng số tiền và nội dung để đơn hàng được xử lý nhanh chóng.
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleQRCancel}
                                    className="flex-1 py-3 px-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleQRConfirm}
                                    className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                                >
                                    Đã chuyển khoản
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};

export default Checkout;