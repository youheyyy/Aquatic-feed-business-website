import { useState, useEffect, useCallback } from 'react';
import { orderService } from '../api/orderService';
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  UpdateOrderStatusRequest,
  OrderQueryParams,
  SearchOrderParams,
  OrderStatus
} from '../types/order';

interface UseOrdersResult {
  orders: Order[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  fetchOrders: (params?: OrderQueryParams) => Promise<void>;
  searchOrders: (params: SearchOrderParams) => Promise<void>;
  createOrder: (data: CreateOrderRequest) => Promise<Order | null>;
  updateOrder: (id: number, data: UpdateOrderRequest) => Promise<Order | null>;
  updateOrderStatus: (id: number, status: OrderStatus) => Promise<Order | null>;
  deleteOrder: (id: number) => Promise<boolean>;
  refreshOrders: () => Promise<void>;
}

export const useOrders = (autoFetch: boolean = true): UseOrdersResult => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [lastParams, setLastParams] = useState<OrderQueryParams>({});

  const fetchOrders = useCallback(async (params?: OrderQueryParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.getAllOrders(params);
      if (response.success && response.data) {
        setOrders(response.data);
        setTotalCount(response.count || 0);
        setLastParams(params || {});
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchOrders = useCallback(async (params: SearchOrderParams) => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.searchOrders(params);
      if (response.success && response.data) {
        setOrders(response.data);
        setTotalCount(response.count || 0);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tìm kiếm đơn hàng');
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (data: CreateOrderRequest): Promise<Order | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.createOrder(data);
      if (response.success && response.data) {
        await fetchOrders(lastParams);
        return response.data;
      }
      return null;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tạo đơn hàng');
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, lastParams]);

  const updateOrder = useCallback(async (
    id: number, 
    data: UpdateOrderRequest
  ): Promise<Order | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.updateOrder(id, data);
      if (response.success && response.data) {
        await fetchOrders(lastParams);
        return response.data;
      }
      return null;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi cập nhật đơn hàng');
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, lastParams]);

  const updateOrderStatus = useCallback(async (
    id: number, 
    status: OrderStatus
  ): Promise<Order | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.updateOrderStatus(id, { status });
      if (response.success && response.data) {
        await fetchOrders(lastParams);
        return response.data;
      }
      return null;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, lastParams]);

  const deleteOrder = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.deleteOrder(id);
      if (response.success) {
        await fetchOrders(lastParams);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi xóa đơn hàng');
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, lastParams]);

  const refreshOrders = useCallback(async () => {
    await fetchOrders(lastParams);
  }, [fetchOrders, lastParams]);

  useEffect(() => {
    if (autoFetch) {
      fetchOrders();
    }
  }, [autoFetch, fetchOrders]);

  return {
    orders,
    loading,
    error,
    totalCount,
    fetchOrders,
    searchOrders,
    createOrder,
    updateOrder,
    updateOrderStatus,
    deleteOrder,
    refreshOrders,
  };
};

export default useOrders;