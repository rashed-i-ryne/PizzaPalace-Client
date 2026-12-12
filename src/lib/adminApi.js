const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const fetchAllUsers = async ({ search = "", role = "all" } = {}) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role && role !== "all") params.set("role", role);

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE}/api/admin/users${query}`, {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to load users.");
  }
  return data;
};

export const updateUserRoleRequest = async (id, role) => {
  const res = await fetch(`${API_BASE}/api/admin/users/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ role }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to update user role.");
  }
  return data;
};

export const toggleUserBlockRequest = async (id, isBlocked) => {
  const res = await fetch(`${API_BASE}/api/admin/users/${id}/block`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ isBlocked }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to update block status.");
  }
  return data;
};

export const fetchAdminStats = async () => {
  const res = await fetch(`${API_BASE}/api/admin/stats`, {
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to load admin statistics.");
  }
  return data;
};