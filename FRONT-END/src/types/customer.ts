// src/types/customer.ts

export interface Customer {
  customerid: number;
  userid: number;
  fullname: string;
  address: string | null;
  city: string | null;
  username: string;
  email: string;
  phone: string;
  avata: string | null;
}

export interface CustomerOrder {
  orderid: number;
  customerid: number;
  orderdate: string;
  status: string;
  totalamount: number;
  total_items: number;
  total_amount: number;
}

export interface CustomerStatistics {
  total_orders: number;
  total_spent: number;
  avg_order_value: number;
  last_order_date: string | null;
}

export interface CustomerStatisticsResponse {
  customer: {
    customerId: number;
    fullName: string;
    email: string;
  };
  statistics: CustomerStatistics;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  total?: number;
}

export interface CreateCustomerDto {
  userId: number;
  fullName: string;
  address?: string;
  city?: string;
}

export interface UpdateCustomerDto {
  fullName?: string;
  address?: string;
  city?: string;
}
