import { useState, useEffect, useCallback } from "react";
import type { Order } from "../types/types";
import apiClient from "../apiClient/apiClient";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* 🔹 Fetch all orders */
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get<Order[]>("/orders");
      setOrders(response.data);
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  /* 🔹 Helpers (same API as before) */
  const getAllOrders = (): Order[] => orders;

  const getOrdersByStatus = (status: string): Order[] =>
    orders.filter(order => order.status === status);

  const getOrdersByUser = (userId: string): Order[] =>
    orders.filter(order => order.userId === userId);

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
    getAllOrders,
    getOrdersByStatus,
    getOrdersByUser,
  };
};