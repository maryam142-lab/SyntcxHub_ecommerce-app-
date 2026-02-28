import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const applyCartPayload = (payload) => {
    setItems(payload.items || []);
    setSubtotal(payload.subtotal || 0);
  };

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get("/api/cart");
      applyCartPayload(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart().catch(() => {
      setItems([]);
      setSubtotal(0);
    });
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      throw new Error("Please log in to add items to cart");
    }

    const response = await api.post("/api/cart", { productId, quantity });
    applyCartPayload(response.data);
    return response.data;
  };

  const updateCartQuantity = async (productId, quantity) => {
    const response = await api.put("/api/cart", { productId, quantity });
    applyCartPayload(response.data);
    return response.data;
  };

  const removeFromCart = async (productId) => {
    const response = await api.delete(`/api/cart/${productId}`);
    applyCartPayload(response.data);
    return response.data;
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const value = useMemo(
    () => ({
      items,
      subtotal,
      loading,
      itemCount,
      fetchCart,
      addToCart,
      updateCartQuantity,
      removeFromCart
    }),
    [items, subtotal, loading, itemCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
