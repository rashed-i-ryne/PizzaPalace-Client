"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";

const CartContext = createContext(null);
const STORAGE_KEY = "pizzapalace_cart";
const CART_EVENT = "pizzapalace-cart-change";
const EMPTY_CART_JSON = "[]";

const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
};

const getSnapshot = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? EMPTY_CART_JSON;
  } catch {
    return EMPTY_CART_JSON;
  }
};

const getServerSnapshot = () => EMPTY_CART_JSON;

const readCurrentCart = () => {
  try {
    const parsed = JSON.parse(getSnapshot());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCart = (nextCart) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCart));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
};

export const CartProvider = ({ children }) => {
  const rawCart = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const cart = useMemo(() => {
    try {
      const parsed = JSON.parse(rawCart);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawCart]);

  const addToCart = (pizza, qty = 1) => {
    const current = readCurrentCart();
    const existing = current.find((item) => item._id === pizza._id);

    const nextCart = existing
      ? current.map((item) =>
          item._id === pizza._id
            ? { ...item, quantity: item.quantity + qty }
            : item
        )
      : [
          ...current,
          {
            _id: pizza._id,
            name: pizza.name,
            price: Number(pizza.price),
            image: pizza.image,
            size: pizza.size || 'Medium (12")',
            quantity: qty,
          },
        ];

    writeCart(nextCart);
    toast.success(`${pizza.name} added to cart`);
  };

  const updateQuantity = (id, delta) => {
    const nextCart = readCurrentCart()
      .map((item) =>
        item._id === id ? { ...item, quantity: item.quantity + delta } : item
      )
      .filter((item) => item.quantity > 0);

    writeCart(nextCart);
  };

  const removeFromCart = (id) => {
    const nextCart = readCurrentCart().filter((item) => item._id !== id);
    writeCart(nextCart);
    toast.info("Item removed from cart");
  };

  const clearCart = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(CART_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
};