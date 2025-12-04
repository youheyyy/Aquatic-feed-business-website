import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export interface CartItemAPI {
    cartid: number;
    customerid: number;
    productid: number;
    quantity: number;
    unitprice: number;
    productname: string;
    description?: string;
    unit: string;
    weight?: number;
    categoryname?: string;
    suppliername?: string;
    imageurl?: string;
    subtotal: number;
    createdat: string;
    updatedat: string;
}

export interface CartSummary {
    totalItems: number;
    totalQuantity: number;
    totalAmount: number;
}

export interface CartResponse {
    success: boolean;
    message: string;
    data: {
        items: CartItemAPI[];
        summary: CartSummary;
    };
}

export const cartService = {
    // Lấy giỏ hàng của customer
    getCart: async (customerId: number) => {
        const response = await axios.get<CartResponse>(`${API_URL}/cart/customer/${customerId}`);
        return response.data;
    },

    // Lấy tổng giá trị giỏ hàng
    getCartTotal: async (customerId: number) => {
        const response = await axios.get<{ success: boolean; message: string; data: CartSummary }>(`${API_URL}/cart/customer/${customerId}/total`);
        return response.data;
    },

    // Lấy cart item theo ID
    getCartItemById: async (cartId: number) => {
        const response = await axios.get<{ success: boolean; message: string; data: CartItemAPI }>(`${API_URL}/cart/${cartId}`);
        return response.data;
    },

    // Thêm sản phẩm vào giỏ hàng
    addToCart: async (data: { customerid: number; productid: number; quantity: number; unitprice?: number; imageurl?: string }) => {
        const response = await axios.post<{ success: boolean; message: string; data: CartItemAPI }>(`${API_URL}/cart`, data);
        return response.data;
    },

    // Cập nhật cart item
    updateCartItem: async (cartId: number, data: { quantity?: number; unitprice?: number }) => {
        const response = await axios.put<{ success: boolean; message: string; data: CartItemAPI }>(`${API_URL}/cart/${cartId}`, data);
        return response.data;
    },

    // Xóa item khỏi giỏ hàng
    removeFromCart: async (cartId: number) => {
        const response = await axios.delete<{ success: boolean; message: string }>(`${API_URL}/cart/${cartId}`);
        return response.data;
    },

    // Xóa toàn bộ giỏ hàng
    clearCart: async (customerId: number) => {
        const response = await axios.delete<{ success: boolean; message: string; data: { deletedCount: number } }>(`${API_URL}/cart/customer/${customerId}`);
        return response.data;
    },

    // Gộp giỏ hàng từ localStorage (guest) vào tài khoản người dùng
    mergeGuestCart: async (customerId: number, items: Array<{ productid: number; quantity: number; unitprice: number; imageurl?: string }>) => {
        const response = await axios.post<{
            success: boolean;
            message: string;
            data: {
                mergedCount: number;
                items: CartItemAPI[];
                summary: CartSummary;
                errors?: Array<{ productid: number; error: string }>;
            }
        }>(`${API_URL}/cart/merge`, { customerId, items });
        return response.data;
    }
};
