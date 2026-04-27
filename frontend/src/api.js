const API_URL = "http://localhost:4000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers,
    },
    method: options.method || "GET",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  getHabits: (token) => request("/habits", { token }),
  createHabit: (token, body) => request("/habits", { method: "POST", token, body }),
  updateHabit: (token, id, body) => request(`/habits/${id}`, { method: "PUT", token, body }),
  deleteHabit: (token, id) => request(`/habits/${id}`, { method: "DELETE", token }),
  toggleHabit: (token, id, completed) =>
    request(`/habits/${id}/check-in`, { method: "POST", token, body: { completed } }),
  getProfileSummary: (token) => request("/profile/summary", { token }),
  getAdminUsers: (token) => request("/admin/users", { token }),
  getAdminUserHabits: (token, id) => request(`/admin/users/${id}/habits`, { token }),
};
