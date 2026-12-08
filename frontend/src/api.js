import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

api.interceptors.request.use(config => {
  const stored = localStorage.getItem("sdbce_session");
  if (stored) {
    try {
      const session = JSON.parse(stored);
      if (session.token) config.headers.Authorization = `Bearer ${session.token}`;
    } catch {}
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => Promise.reject(error.response?.data?.message ? new Error(error.response.data.message) : error)
);

export default api;
