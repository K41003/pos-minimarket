import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pos_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pos_token");
      localStorage.removeItem("pos_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;

export const authApi = {
  login: (credentials) => api.post("/login", credentials),
  logout: () => api.post("/logout"),
  me: () => api.get("/me"),
};

export const productApi = {
  getAll: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  lookup: (barcode) => api.get("/products/lookup", { params: { barcode } }),
};

export const transactionApi = {
  getAll: (params) => api.get("/transactions", { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post("/transactions", data),
};

export const dashboardApi = {
  getSummary: () => api.get("/dashboard"),
};

export const stockApi = {
  stockIn: (data) => api.post("/stock/in", data),
  opname: (data) => api.post("/stock/opname", data),
  getLogs: (params) => api.get("/stock/logs", { params }),
};

export const userApi = {
  getAll: () => api.get("/users"),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};
