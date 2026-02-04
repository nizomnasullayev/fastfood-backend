import { useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { MyContext } from "../context/MyContext";
import type { OrderProduct, Product, User } from "../types/types";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export interface ContextType {
  state: TypeState;
  dispatch: Dispatch<Action>;
}

export interface TypeState {
  user: User | null;
  isLoading: boolean;
  cart: Product[];
  orderProducts: OrderProduct[];
}

type SET_USER = { type: "SET_USER"; payload: User };
type LOGOUT = { type: "LOGOUT" };
type SET_LOADING = { type: "SET_LOADING"; payload: boolean };
type ADD_TO_CART = { type: "ADD_TO_CART"; payload: Product };
type REMOVE_FROM_CART = { type: "REMOVE_FROM_CART"; payload: string };
type INCREASE_QUANTITY = { type: "INCREASE_QUANTITY"; payload: string };
type DECREASE_QUANTITY = { type: "DECREASE_QUANTITY"; payload: string };
type CLEAR_CART = { type: "CLEAR_CART" };
type GET_ORDER_PRODUCTS = { type: "GET_ORDER_PRODUCTS"; payload: OrderProduct[] };

type Action =
  | SET_USER
  | LOGOUT
  | SET_LOADING
  | ADD_TO_CART
  | REMOVE_FROM_CART
  | INCREASE_QUANTITY
  | DECREASE_QUANTITY
  | CLEAR_CART
  | GET_ORDER_PRODUCTS;

function reducer(state: TypeState, action: Action): TypeState {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload };
    case "LOGOUT":
      return { ...state, user: null };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "ADD_TO_CART":
      return { ...state, cart: [...state.cart, { ...action.payload, quantity: 1 }] };
    case "REMOVE_FROM_CART":
      return { ...state, cart: state.cart.filter((p) => p.id !== action.payload) };
    case "INCREASE_QUANTITY":
      return {
        ...state,
        cart: state.cart.map((p) => (p.id === action.payload ? { ...p, quantity: (p.quantity ?? 0) + 1 } : p)),
      };
    case "DECREASE_QUANTITY":
      return {
        ...state,
        cart: state.cart.map((p) => (p.id === action.payload ? { ...p, quantity: (p.quantity || 0) - 1 } : p)),
      };
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "GET_ORDER_PRODUCTS":
      return { ...state, orderProducts: action.payload };
    default:
      return state;
  }
}

function CreateContextPro({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, {
    user: null,
    isLoading: true,
    cart: JSON.parse(localStorage.getItem("cart") || "[]") as Product[],
    orderProducts: [],
  });

  // Sync cart with localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(state.cart));
  }, [state.cart]);

  // Axios instance
  const axiosInstance = axios.create({
    baseURL: "http://127.0.0.1:8000", // change to your backend
    headers: { "Content-Type": "application/json" },
  });

  // Add JWT token to headers
  axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers!["Authorization"] = `Bearer ${token}`;
    return config;
  });

  // Handle token refresh on 401
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const refreshToken = localStorage.getItem("refreshToken");
          if (!refreshToken) throw new Error("No refresh token");

          const res = await axios.post("http://127.0.0.1:8000/auth/refresh", { token: refreshToken });
          localStorage.setItem("token", res.data.accessToken);

          originalRequest.headers["Authorization"] = `Bearer ${res.data.accessToken}`;
          return axios(originalRequest);
        } catch (err) {
          dispatch({ type: "LOGOUT" });
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          return Promise.reject(err);
        }
      }
      return Promise.reject(error);
    }
  );

  // Fetch user on mount
  useEffect(() => {
    const fetchUser = async () => {
      dispatch({ type: "SET_LOADING", payload: true });
      const token = localStorage.getItem("token");

      if (!token) {
        dispatch({ type: "LOGOUT" });
        dispatch({ type: "SET_LOADING", payload: false });
        return;
      }

      try {
        const res = await axiosInstance.get("/users/me");
        console.log("Fetched user:", res.data); // Debugging

        if (!res.data || typeof res.data !== "object") {
          throw new Error("Invalid user data");
        }

        const userData: User = {
          ...res.data,
          roles: Array.isArray(res.data.roles) ? res.data.roles : [],
        };

        dispatch({ type: "SET_USER", payload: userData });
      } catch (err) {
        console.error("Failed to fetch user:", err);
        dispatch({ type: "LOGOUT" });
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    fetchUser();
  }, []);

  // Redirect non-admin roles
  useEffect(() => {
    if (!state.user) return;
    const roles = Array.isArray(state.user.roles) ? state.user.roles : [];
    if (roles.includes("admin")) return;
    if (roles.includes("waiter")) navigate("/waiter");
    if (roles.includes("chef")) navigate("/chef");
  }, [state.user]);

  return <MyContext.Provider value={{ state, dispatch }}>{children}</MyContext.Provider>;
}

export default CreateContextPro;