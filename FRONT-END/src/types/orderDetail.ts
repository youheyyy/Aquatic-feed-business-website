// src/types/orderDetail.ts

export interface OrderDetail {
  orderdetailid: number;
  orderid: number;
  productid: number;
  quantity: number;
  unitprice: number;
  product_name?: string;
  product_unit?: string;
  product_price?: number;
  total_price?: number;
  orderdate?: string;
  order_status?: string;
}

export interface CreateOrderDetailRequest {
  orderid: number;
  productid: number;
  quantity: number;
  unitprice: number;
}

export interface CreateMultipleOrderDetailsRequest {
  orderDetails: CreateOrderDetailRequest[];
}

export interface UpdateOrderDetailRequest {
  quantity?: number;
  unitprice?: number;
}

export interface OrderTotalResponse {
  total_amount: number;
  total_items: number;
}

export interface TopSellingProduct {
  productid: number;
  name: string;
  unit: string;
  total_quantity_sold: number;
  total_orders: number;
  total_revenue: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  count?: number;
  error?: string;
}