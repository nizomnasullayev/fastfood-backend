import { useEffect, useState } from "react";
import apiClient from "../apiClient/apiClient";
import type { OrderProduct } from "../types/types";

function useOrderProducts() {
  const [allProducts, setAllProducts] = useState<OrderProduct[]>([]);
  const [groupedProducts, setGroupedProducts] = useState<OrderProduct[]>([]);
  const [loading, setLoading] = useState(true);

  /* 🔹 Fetch all order products */
  const getAllOrderProducts = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<OrderProduct[]>("/orders/products");
      setAllProducts(res.data);
    } catch (error) {
      console.error("Error fetching order products:", error);
    } finally {
      setLoading(false);
    }
  };

  /* 🔹 Initial fetch */
  useEffect(() => {
    getAllOrderProducts();
  }, []);

  /* 🔹 Group products by name */
  useEffect(() => {
    const productMap: Record<string, OrderProduct> = {};

    allProducts.forEach(product => {
      if (!product.name) return;

      if (!productMap[product.name]) {
        productMap[product.name] = { ...product };
      } else {
        productMap[product.name].quantity += product.quantity;
        productMap[product.name].price += product.price;
      }
    });

    setGroupedProducts(Object.values(productMap));
  }, [allProducts]);

  return {
    allProducts,
    groupedProducts,
    loading,
    refetch: getAllOrderProducts,
  };
}

export default useOrderProducts;