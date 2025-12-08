// src/types/payment.ts

export interface Payment {
  paymentid: number;
  orderid: number;
  method: string;
  amount: number;
  paymentdate: string;
  order_total?: number;
  order_status?: string;
  customer_name?: string;
  customer_phone?: string;
  customer_avata?: string;
  orderdate?: string;
  customerid?: number;
}

export interface PaymentResponse {
  success: boolean;
  data?: Payment | Payment[];
  count?: number;
  message?: string;
  error?: string;
}

export interface RevenueByMethod {
  method: string;
  total_transactions: number;
  total_amount: number;
  average_amount: number;
}

export interface RevenueByDate {
  payment_date: string;
  total_transactions: number;
  total_amount: number;
}

export interface TotalRevenue {
  total_payments: number;
  total_revenue: number;
  average_payment: number;
}

export interface CreatePaymentData {
  orderid: number;
  method: string;
  amount: number;
  paymentdate?: string;
}

export interface UpdatePaymentData {
  method?: string;
  amount?: number;
  paymentdate?: string;
}
