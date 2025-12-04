import { OrderStatus } from '../types/order';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipping',
  'Completed',
  'Cancelled'
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  'Pending': 'Chờ xử lý',
  'Processing': 'Đang xử lý',
  'Shipping': 'Đang giao',
  'Completed': 'Hoàn thành',
  'Cancelled': 'Đã hủy'
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  'Pending': 'warning',
  'Processing': 'info',
  'Shipping': 'primary',
  'Completed': 'success',
  'Cancelled': 'error'
};

// Tailwind CSS classes
export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Processing': 'bg-blue-100 text-blue-800 border-blue-300',
  'Shipping': 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Completed': 'bg-green-100 text-green-800 border-green-300',
  'Cancelled': 'bg-red-100 text-red-800 border-red-300'
};

export const MONTH_NAMES = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
  'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
  'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
];