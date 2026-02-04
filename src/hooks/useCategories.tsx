import { useEffect, useState } from "react";
import type { Category } from "../types/types";
import apiClient from "../apiClient/apiClient";

function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* 🔹 Fetch categories */
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Category[]>("/categories");
      setCategories(response.data);
    } catch (err) {
      console.error("Fetch categories error:", err);
      setError("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  /* 🔹 Add category */
  const addCategory = async (data: Omit<Category, "id">) => {
    try {
      const response = await apiClient.post<Category>("/categories", data);
      setCategories((prev) => [...prev, response.data]);
    } catch (err) {
      console.error("Add category error:", err);
      setError("Failed to add category");
    }
  };

  /* 🔹 Update category */
  const updateCategory = async (
    id: string,
    updatedData: Partial<Category>
  ) => {
    try {
      const response = await apiClient.put<Category>(
        `/categories/${id}`,
        updatedData
      );
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? response.data : cat))
      );
    } catch (err) {
      console.error("Update category error:", err);
      setError("Failed to update category");
    }
  };

  /* 🔹 Delete category */
  const deleteCategory = async (id: string) => {
    try {
      await apiClient.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (err) {
      console.error("Delete category error:", err);
      setError("Failed to delete category");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch: fetchCategories,
  };
}

export default useCategories;