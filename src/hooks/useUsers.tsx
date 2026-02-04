import { useEffect, useState } from "react";
import type { User } from "../types/types";
import apiClient from "../apiClient/apiClient";
import { toast } from "react-toastify";

function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getUsers();
  }, []);

  /* 🔹 Fetch all users */
  const getUsers = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<User[]>("/users");
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  /* 🔹 Update user roles */
  const updateUserRole = async (userId: string, newRoles: string[]) => {
    try {
      await apiClient.patch(`/users/${userId}/roles`, {
        roles: newRoles,
      });

      toast.success("User roles updated!");
      await getUsers();
    } catch (error) {
      console.error("Error updating user role:", error);
      toast.error("Failed to update roles");
    }
  };

  /* 🔹 Delete user */
  const deleteUser = async (userId: string) => {
    try {
      await apiClient.delete(`/users/${userId}`);
      toast.success("User deleted!");
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  /* 🔹 Search */
  const filteredUsers = users.filter(
    u =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return {
    users: filteredUsers,
    loading,
    updateUserRole,
    deleteUser,
    searchTerm,
    setSearchTerm,
  };
}

export default useUsers;