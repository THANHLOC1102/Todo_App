import axios from "axios";
const BASE_URL =
  import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api";

const api = axios.create({
  baseURL: BASE_URL,
});

// --- Gắn accessToken vào mọi request (trừ /auth/*) ---
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("todox-access-token");
  if (token && !config.url?.startsWith("/auth")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Tự động refresh accessToken khi gặp lỗi 401, rồi gọi lại request cũ 1 lần ---
let isRefreshing = false;
let pendingQueue = [];

const processQueue = (newToken) => {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (newToken) resolve(newToken);
    else reject(new Error("Refresh token thất bại"));
  });
  pendingQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.startsWith("/auth")
    ) {
      const refreshToken = localStorage.getItem("todox-refresh-token");
      if (!refreshToken) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Nếu đang có 1 request khác cũng đang refresh, xếp hàng đợi thay vì gọi refresh 2 lần
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const newAccessToken = res.data.accessToken;
        localStorage.setItem("todox-access-token", newAccessToken);
        processQueue(newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(null);
        // refreshToken cũng hết hạn/không hợp lệ -> buộc đăng xuất, quay về trang login
        localStorage.removeItem("todox-access-token");
        localStorage.removeItem("todox-refresh-token");
        localStorage.removeItem("todox-user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
