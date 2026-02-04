import { useEffect, useState } from "react";
import type { Product, Reviews } from "../types/types";
import apiClient from "../apiClient/apiClient";
// import type { FieldValues } from "react-hook-form";

export type ReviewWithUser = Reviews & {
  id: number;
  user?: {
    id: string;
    name?: string;
    email?: string;
  } | null;
};

function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ReviewWithUser[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ------------------ PRODUCTS ------------------ */

  const getProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Backend doesn't filter by category in query params
      // Filter on frontend if needed, or handle separately
      const { data } = await apiClient.get<Product[]>("/products");

      setProducts(data);
    } catch (err) {
      console.error("Get products error:", err);
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const addProduct = async (formData: FormData) => {
    try {
      // Backend expects FormData with fields: name, price, category_id, description, weight, image
      await apiClient.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      await getProducts();
    } catch (err) {
      console.error("Add product error:", err);
      setError("Failed to add product");
      throw err;
    }
  };

  const updateProduct = async (id: string, formData: FormData) => {
    try {
      // Backend expects FormData with fields: name, price, category_id, description, weight, image
      await apiClient.put(`/products/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      await getProducts();
    } catch (err) {
      console.error("Update product error:", err);
      setError("Failed to update product");
      throw err;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await apiClient.delete(`/products/${id}`);
      await getProducts();
    } catch (err) {
      console.error("Delete product error:", err);
      setError("Failed to delete product");
      throw err;
    }
  };

  /* ------------------ REVIEWS ------------------ */

  const getProductReviews = async (productId: string) => {
    try {
      setError(null);

      const { data } = await apiClient.get<ReviewWithUser[]>(
        `/products/${productId}/reviews`
      );

      setReviews(data);
    } catch (err) {
      console.error("Get reviews error:", err);
      setError("Failed to load reviews");
    }
  };

  const addReview = async (
    productId: string,
    review: { title: string; rating: number }
  ) => {
    try {
      // Backend expects JSON with title and rating (rating: 1-5)
      await apiClient.post(`/products/${productId}/reviews`, review);
      await getProductReviews(productId);
    } catch (err) {
      console.error("Add review error:", err);
      setError("Failed to add review");
      throw err;
    }
  };

  return {
    products,
    reviews,
    selectedCategory,
    setSelectedCategory,
    loading,
    error,

    addProduct,
    updateProduct,
    deleteProduct,

    getProductReviews,
    addReview,
  };
}

export default useProducts;