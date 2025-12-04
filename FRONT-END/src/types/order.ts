export interface OrderDetail {
  orderdetailid?: number;
  productid: number;
  product_name?: string;
  product_unit?: string;
  product_price?: number;
  quantity: number;
  unitprice: number;
  subtotal?: number;
  total_price?: number;
}

export interface Order {
  orderid: number;
  customerid: number;
  orderdate: string;
  totalamount: number;
  status: OrderStatus;
  customer_name?: string;
  customer_address?: string;
  customer_city?: string;
  customer_phone?: string;
  customer_email?: string;
  customer_username?: string;
  total_items?: number;
  order_details?: OrderDetail[];
}

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipping'
  | 'Completed'
  | 'Cancelled';

export interface CreateOrderRequest {
  customerid: number;
  orderdate?: string;
  status?: OrderStatus;
  orderDetails: OrderDetail[];
}

export interface UpdateOrderRequest {
  customerid?: number;
  orderdate?: string;
  totalamount?: number;
  status?: OrderStatus;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface OrderStats {
  status: OrderStatus;
  count: number;
  total_revenue: number;
}

export interface RevenueByMonth {
  month: number;
  total_orders: number;
  total_revenue: number;
}

export interface OrderQueryParams {
  limit?: number;
  offset?: number;
  status?: OrderStatus;
}

export interface SearchOrderParams {
  q: string;
  status?: OrderStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  year?: number;
  error?: string;
  validStatuses?: OrderStatus[];
}