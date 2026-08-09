import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("todox-user");
    return saved ? JSON.parse(saved) : null;
  });
  const [accessToken, setAccessToken] = useState(() =>
    localStorage.getItem("todox-access-token"),
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (accessToken) {
      localStorage.setItem("todox-access-token", accessToken);
    } else {
      localStorage.removeItem("todox-access-token");
    }
  }, [accessToken]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("todox-user", JSON.stringify(user));
    } else {
      localStorage.removeItem("todox-user");
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      setAccessToken(res.data.accessToken);
      localStorage.setItem("todox-refresh-token", res.data.refreshToken);
      setUser(res.data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Đăng nhập thất bại",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      await api.post("/auth/register", { name, email, password });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Đăng ký thất bại",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("todox-refresh-token");
    try {
      if (refreshToken) await api.post("/auth/logout", { refreshToken });
    } catch (e) {
      // vẫn đăng xuất ở client dù request logout tới server thất bại
    }
    localStorage.removeItem("todox-refresh-token");
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, setAccessToken, login, register, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
