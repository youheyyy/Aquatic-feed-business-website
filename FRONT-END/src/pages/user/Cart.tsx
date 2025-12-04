import React, { useState, useEffect } from 'react';
import { Trash2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cartService, CartItemAPI } from '../../api/cartService';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

interface CartItemUI extends CartItemAPI {
    selected: boolean;
}

const Cart: React.FC = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
    const [cartItems, setCartItems] = useState<CartItemUI[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [customerId, setCustomerId] = useState<number | null>(null);

    // Get customer ID
    useEffect(() => {
        const fetchCustomerId = async () => {
            if (!isAuthenticated || !user) {
                navigate('/login');
                return;
            }

            try {
                const customerStr = localStorage.getItem('customer');
                if (customerStr) {
                    const customer = JSON.parse(customerStr);
                    // Handle both camelCase and lowercase
                    const id = customer.customerId || customer.customerid;
                    console.log('🔍 Cart page - Customer ID:', id, 'from', customer);
                    setCustomerId(id);
                }
            } catch (err) {
                console.error('Error getting customer ID:', err);
            }
        };

        fetchCustomerId();
    }, [isAuthenticated, user, navigate]);

    // Fetch cart items
    useEffect(() => {
        const fetchCart = async () => {
            if (!customerId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await cartService.getCart(customerId);

                if (response.success) {
                    // Add selected property to each item and ensure numeric fields are numbers
                    const itemsWithSelection = response.data.items.map((item: CartItemAPI) => ({
                        ...item,
                        unitprice: Number(item.unitprice),
                        subtotal: Number(item.subtotal),
                        quantity: Number(item.quantity),
                        selected: true
                    }));
                    setCartItems(itemsWithSelection);
                }
            } catch (err: any) {
                console.error('Error fetching cart:', err);
                setError(err.response?.data?.message || 'Không thể tải giỏ hàng');
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, [customerId]);

    const formatCurrency = (amount: number): string => {
        return amount.toLocaleString('vi-VN') + 'đ';
    };

    const getImageUrl = (imageUrl?: string) => {
        if (!imageUrl) return 'https://via.placeholder.com/64';
        if (imageUrl.startsWith('http')) return imageUrl;
        return `http://localhost:5000${imageUrl}`;
    };

    const handleQuantityChange = async (cartId: number, newQuantity: number) => {
        if (newQuantity < 1) return;

        try {
            await cartService.updateCartItem(cartId, { quantity: newQuantity });
            setCartItems(items =>
                items.map(item =>
                    item.cartid === cartId
                        ? { ...item, quantity: newQuantity, subtotal: item.unitprice * newQuantity }
                        : item
                )
            );
        } catch (err: any) {
            console.error('Error updating quantity:', err);
            alert(err.response?.data?.message || 'Không thể cập nhật số lượng');
        }
    };

    const handleSelectItem = (cartId: number) => {
        setCartItems(items =>
            items.map(item =>
                item.cartid === cartId ? { ...item, selected: !item.selected } : item
            )
        );
    };

    const handleSelectAll = () => {
        const allSelected = cartItems.every(item => item.selected);
        setCartItems(items =>
            items.map(item => ({ ...item, selected: !allSelected }))
        );
    };

    const handleDeleteItem = async (cartId: number) => {
        if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) return;

        try {
            await cartService.removeFromCart(cartId);
            setCartItems(items => items.filter(item => item.cartid !== cartId));
        } catch (err: any) {
            console.error('Error deleting item:', err);
            alert(err.response?.data?.message || 'Không thể xóa sản phẩm');
        }
    };

    const calculateSubtotal = (): number => {
        return cartItems
            .filter(item => item.selected)
            .reduce((sum, item) => sum + item.subtotal, 0);
    };

    const handleCheckout = () => {
        const selectedItems = cartItems.filter(item => item.selected);
        if (selectedItems.length === 0) {
            alert('Vui lòng chọn ít nhất một sản phẩm để thanh toán');
            return;
        }
        navigate('/checkout');
    };

    const selectedCount = cartItems.filter(item => item.selected).length;
    const allSelected = cartItems.length > 0 && cartItems.every(item => item.selected);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Đang tải giỏ hàng...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4 py-8">
                {/* Breadcrumbs */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <Link to="/home" className="text-green-600 text-sm font-medium hover:underline">
                        Trang chủ
                    </Link>
                    <span className="text-gray-500 text-sm font-medium">/</span>
                    <span className="text-gray-900 dark:text-white text-sm font-medium">Giỏ hàng</span>
                </div>

                {/* Page Heading */}
                <div className="flex flex-wrap justify-between gap-3 mb-8">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-gray-900 dark:text-white text-4xl font-black">
                            Giỏ hàng của bạn
                        </h1>
                        <p className="text-green-700 dark:text-green-400 text-base">
                            Bạn đang có {cartItems.length} sản phẩm trong giỏ hàng
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {cartItems.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-12 text-center">
                        <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Giỏ hàng trống</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
                        <Link to="/product" className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors">
                            <ArrowLeft size={20} />
                            Tiếp tục mua hàng
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Left Column: Cart Items */}
                        <div className="flex-grow lg:w-2/3">
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <th className="px-6 py-4 text-left">
                                                <input
                                                    type="checkbox"
                                                    checked={allSelected}
                                                    onChange={handleSelectAll}
                                                    className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                                                />
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300" colSpan={2}>
                                                Sản phẩm
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Đơn giá
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Số lượng
                                            </th>
                                            <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Thành tiền
                                            </th>
                                            <th className="px-6 py-4"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                        {cartItems.map(item => (
                                            <tr key={item.cartid} className={item.selected ? 'bg-green-50/30 dark:bg-green-900/10' : ''}>
                                                <td className="px-6 py-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={item.selected}
                                                        onChange={() => handleSelectItem(item.cartid)}
                                                        className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <img
                                                        src={getImageUrl(item.imageurl)}
                                                        alt={item.productname}
                                                        className="w-16 h-16 object-cover rounded-md"
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            target.src = 'https://via.placeholder.com/64';
                                                        }}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {item.productname}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {item.unit}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                                    {formatCurrency(item.unitprice)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleQuantityChange(item.cartid, item.quantity - 1)}
                                                            className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                                        >
                                                            -
                                                        </button>
                                                        <input
                                                            type="text"
                                                            value={item.quantity}
                                                            onChange={(e) => {
                                                                const val = parseInt(e.target.value) || 1;
                                                                handleQuantityChange(item.cartid, val);
                                                            }}
                                                            className="w-12 h-8 text-center rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500"
                                                        />
                                                        <button
                                                            onClick={() => handleQuantityChange(item.cartid, item.quantity + 1)}
                                                            className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900 dark:text-white">
                                                    {formatCurrency(item.subtotal)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <button
                                                        onClick={() => handleDeleteItem(item.cartid)}
                                                        className="text-red-500 hover:text-red-700 transition-colors"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-6">
                                <Link to="/product" className="flex items-center gap-2 text-green-600 font-medium hover:underline">
                                    <ArrowLeft size={20} />
                                    Tiếp tục mua hàng
                                </Link>
                            </div>
                        </div>

                        {/* Right Column: Order Summary */}
                        <div className="lg:w-1/3">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm sticky top-8">
                                <h2 className="text-gray-900 dark:text-white text-2xl font-bold pb-4 border-b border-gray-200 dark:border-gray-700">
                                    Tóm tắt đơn hàng
                                </h2>

                                <div className="py-4 space-y-3">
                                    <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                        <span>Sản phẩm đã chọn</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {selectedCount}/{cartItems.length}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                        <span>Tạm tính</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {formatCurrency(calculateSubtotal())}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                        <span>Phí vận chuyển</span>
                                        <span className="text-sm">Được tính ở bước sau</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex justify-between items-center font-bold text-lg text-gray-900 dark:text-white">
                                        <span>Tổng cộng</span>
                                        <span>{formatCurrency(calculateSubtotal())}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Chưa bao gồm phí vận chuyển
                                    </p>
                                </div>

                                <div className="mt-6">
                                    <button
                                        onClick={handleCheckout}
                                        disabled={selectedCount === 0}
                                        className="w-full h-12 px-6 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
                                    >
                                        Tiến hành thanh toán ({selectedCount})
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
