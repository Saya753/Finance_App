import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const adminApi = axios.create({
  baseURL: API_BASE_URL,
});

const authHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const adminLogin = async (data) => {
  const response = await adminApi.post("/admin/login", data);
  return response.data;
};

export const getAdminStats = async (token) => {
  const response = await adminApi.get("/admin/stats", authHeader(token));
  return response.data;
};

export const getUsers = async (token) => {
  const response = await adminApi.get("/admin/users", authHeader(token));
  return response.data;
};

export const updateUserStatus = async (token, userId, isActive) => {
  const res = await fetch(
    `http://localhost:8000/admin/users/${userId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ is_active: isActive }),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    console.error(text);
    throw new Error("Status update failed");
  }

  return res.json();
};

export const deleteUser = async (token, userId) => {
  const response = await adminApi.delete(
    `/admin/users/${userId}`,
    authHeader(token),
  );

  return response.data;
};
