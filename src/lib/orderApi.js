const API_BASE =
  typeof window !== "undefined"
    ? ""
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const createStripeCheckoutRequest = async (payload) => {
  const res = await fetch(`${API_BASE}/api/stripe/create-checkout-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to start Stripe checkout.");
  }
  return data;
};

export const verifyStripeSessionRequest = async (sessionId) => {
  const res = await fetch(`${API_BASE}/api/stripe/verify-session/${sessionId}`, {
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Unable to verify payment.");
  }
  return data;
};

export const createCodOrderRequest = async (payload) => {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to place order.");
  }
  return data;
};

export const fetchMyOrders = async () => {
  const res = await fetch(`${API_BASE}/api/orders/my-orders`, {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to load your orders.");
  }
  return data;
};

export const fetchAllOrders = async () => {
  const res = await fetch(`${API_BASE}/api/orders`, {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to load all orders.");
  }
  return data;
};

export const updateOrderStatusRequest = async (id, status) => {
  const res = await fetch(`${API_BASE}/api/orders/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to update order status.");
  }
  return data;
};