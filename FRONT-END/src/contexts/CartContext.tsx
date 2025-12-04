import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { cartService, CartItemAPI } from '../api/cartService';

export interface CartItem {
    productid: number;
    name: string;
    price: number;
    unit: string;
    quantity: number;
    imageurl?: string;
}

interface CartContextType {
    cartItems: CartItem[];
    totalAmount: number;
    totalItems: number;
    loading: boolean;
    addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => Promise<void>;
    removeFromCart: (productid: number) => void;
    updateQuantity: (productid: number, quantity: number) => void;
    clearCart: () => void;
    refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

interface CartProviderProps {
    children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
    const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [customerId, setCustomerId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    // Guest cart key for localStorage
    const GUEST_CART_KEY = 'guestCart';

    // Helper functions for guest cart localStorage
    const getGuestCart = (): CartItem[] => {
        try {
            const guestCartStr = localStorage.getItem(GUEST_CART_KEY);
            if (guestCartStr) {
                return JSON.parse(guestCartStr);
            }
        } catch (err) {
            console.error('Error reading guest cart from localStorage:', err);
        }
        return [];
    };

    const setGuestCart = (items: CartItem[]) => {
        try {
            localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
        } catch (err) {
            console.error('Error saving guest cart to localStorage:', err);
        }
    };

    const clearGuestCart = () => {
        try {
            localStorage.removeItem(GUEST_CART_KEY);
        } catch (err) {
            console.error('Error clearing guest cart from localStorage:', err);
        }
    };

    // Get customer ID from localStorage
    useEffect(() => {
        const getCustomerId = () => {
            if (!isAuthenticated || !user) {
                setCustomerId(null);
                return;
            }

            try {
                const customerStr = localStorage.getItem('customer');
                if (customerStr) {
                    const customer = JSON.parse(customerStr);
                    setCustomerId(customer.customerId);
                }
            } catch (err) {
                console.error('Error getting customer ID:', err);
            }
        };

        getCustomerId();
    }, [isAuthenticated, user]);

    // Fetch cart from backend when customerId is available
    const fetchCart = useCallback(async () => {
        if (!customerId) {
            // Load guest cart from localStorage
            const guestItems = getGuestCart();
            setCartItems(guestItems);
            return;
        }

        try {
            setLoading(true);
            const response = await cartService.getCart(customerId);

            if (response.success && response.data.items) {
                // Convert CartItemAPI to CartItem format
                const items: CartItem[] = response.data.items.map((item: CartItemAPI) => ({
                    productid: item.productid,
                    name: item.productname,
                    price: item.unitprice,
                    unit: item.unit,
                    quantity: item.quantity,
                    imageurl: item.imageurl
                }));
                setCartItems(items);
                console.log('✅ Cart loaded:', items.length, 'items');
            }
        } catch (err) {
            console.error('Error fetching cart:', err);
            setCartItems([]);
        } finally {
            setLoading(false);
        }
    }, [customerId]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // Listen for cart merge event after login
    useEffect(() => {
        const handleCartMerged = () => {
            console.log('📢 Cart merged event received, refreshing cart...');
            fetchCart();
        };

        window.addEventListener('cartMerged', handleCartMerged);
        return () => {
            window.removeEventListener('cartMerged', handleCartMerged);
        };
    }, [fetchCart]);

    // Calculate totals
    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const addToCart = async (item: Omit<CartItem, 'quantity'>, quantity: number = 1) => {
        if (!customerId) {
            // Guest user - store in localStorage
            try {
                const guestItems = getGuestCart();
                const existingIndex = guestItems.findIndex(i => i.productid === item.productid);

                if (existingIndex >= 0) {
                    // Update quantity if item already exists
                    guestItems[existingIndex].quantity += quantity;
                } else {
                    // Add new item
                    guestItems.push({
                        ...item,
                        quantity
                    });
                }

                setGuestCart(guestItems);
                setCartItems(guestItems);
                console.log('✅ Added to guest cart:', item.name);
            } catch (err) {
                console.error('Error adding to guest cart:', err);
                alert('Không thể thêm sản phẩm vào giỏ hàng');
            }
            return;
        }


        // Authenticated user - save to backend
        try {
            setLoading(true);
            await cartService.addToCart({
                customerid: customerId,
                productid: item.productid,
                quantity: quantity,
                unitprice: item.price,
                imageurl: item.imageurl
            });

            // Refresh cart from server to get updated data
            await fetchCart();
        } catch (err: any) {
            console.error('Error adding to cart:', err);
            alert(err.response?.data?.message || 'Không thể thêm sản phẩm vào giỏ hàng');
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = (productid: number) => {
        if (!customerId) {
            // Guest user - remove from localStorage
            const guestItems = getGuestCart();
            const updatedItems = guestItems.filter(item => item.productid !== productid);
            setGuestCart(updatedItems);
            setCartItems(updatedItems);
            return;
        }

        // For authenticated users, this will be handled by Cart.tsx component directly
        // as it needs cartId, not productId
        console.warn('removeFromCart should be called from Cart component with cartId');
    };

    const updateQuantity = (productid: number, quantity: number) => {
        if (!customerId) {
            // Guest user - update localStorage
            const guestItems = getGuestCart();
            const itemIndex = guestItems.findIndex(item => item.productid === productid);

            if (itemIndex >= 0) {
                if (quantity <= 0) {
                    // Remove item if quantity is 0 or less
                    guestItems.splice(itemIndex, 1);
                } else {
                    guestItems[itemIndex].quantity = quantity;
                }
                setGuestCart(guestItems);
                setCartItems(guestItems);
            }
            return;
        }

        // For authenticated users, this will be handled by Cart.tsx component directly
        // as it needs cartId, not productId
        console.warn('updateQuantity should be called from Cart component with cartId');
    };

    const clearCart = async () => {
        if (!customerId) {
            // Guest user - clear localStorage
            clearGuestCart();
            setCartItems([]);
            return;
        }

        try {
            setLoading(true);
            await cartService.clearCart(customerId);
            setCartItems([]);
        } catch (err: any) {
            console.error('Error clearing cart:', err);
            alert(err.response?.data?.message || 'Không thể xóa giỏ hàng');
        } finally {
            setLoading(false);
        }
    };

    const value: CartContextType = {
        cartItems,
        totalAmount,
        totalItems,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart: fetchCart,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
