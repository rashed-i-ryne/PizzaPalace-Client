const API_BASE =
  typeof window !== "undefined"
    ? ""
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const fetchPizzas = async ({ category = "All", search = "" } = {}) => {
  const params = new URLSearchParams();
  if (category && category !== "All") params.set("category", category);
  if (search) params.set("search", search);

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE}/api/pizzas${query}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load pizzas.");
  }
  return res.json();
};

export const fetchPizzaById = async (id) => {
  const res = await fetch(`${API_BASE}/api/pizzas/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Pizza not found.");
  }
  return res.json();
};

export const createPizzaRequest = async (payload) => {
  const res = await fetch(`${API_BASE}/api/pizzas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to create pizza.");
  }
  return data;
};

export const updatePizzaRequest = async (id, payload) => {
  const res = await fetch(`${API_BASE}/api/pizzas/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to update pizza.");
  }
  return data;
};

export const deletePizzaRequest = async (id) => {
  const res = await fetch(`${API_BASE}/api/pizzas/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to delete pizza.");
  }
  return data;
};