import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:8000/api/" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("dermaai_access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("dermaai_refresh");
      if (refresh) {
        try {
          const result = await axios.post("http://127.0.0.1:8000/api/auth/token/refresh/", { refresh });
          localStorage.setItem("dermaai_access", result.data.access);
          original.headers.Authorization = `Bearer ${result.data.access}`;
          return api(original);
        } catch {
          localStorage.removeItem("dermaai_access");
          localStorage.removeItem("dermaai_refresh");
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
