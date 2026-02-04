import { useEffect, useState } from "react";
import type { CarouselItem } from "../types/types";
import apiClient from "../apiClient/apiClient";

function useCarousel() {
  const [carousel, setCarousel] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCarousel();
  }, []);

  const fetchCarousel = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get("/carousels");
      setCarousel(response.data);
    } catch (err) {
      console.error("Fetch carousel error:", err);
      setError("Failed to load carousel slides");
    } finally {
      setLoading(false);
    }
  };

  const addCarousel = async (formData: FormData) => {
    try {
      setError(null);
      // Backend expects FormData with: title1, title2, description, img (file)
      const response = await apiClient.post("/carousels", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setCarousel((prev) => [response.data, ...prev]);
    } catch (err) {
      console.error("Add carousel error:", err);
      setError("Failed to add carousel slide");
      throw err;
    }
  };

  const updateCarousel = async (id: string, formData: FormData) => {
    try {
      setError(null);
      // Backend expects FormData with: title1, title2, description, img (optional)
      const response = await apiClient.put(`/carousels/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setCarousel((prev) =>
        prev.map((item) => (item.id === id ? response.data : item))
      );
    } catch (err) {
      console.error("Update carousel error:", err);
      setError("Failed to update carousel slide");
      throw err;
    }
  };

  const deleteCarousel = async (id: string) => {
    try {
      setError(null);
      await apiClient.delete(`/carousels/${id}`);
      setCarousel((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Delete carousel error:", err);
      setError("Failed to delete carousel slide");
      throw err;
    }
  };

  return { carousel, loading, error, addCarousel, updateCarousel, deleteCarousel };
}

export default useCarousel;