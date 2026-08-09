import { Navigate } from "react-router";
import { useAuth } from "@/context/AuthContext";

// Bọc quanh route cần đăng nhập; chưa có accessToken -> đá về /login
const ProtectedRoute = ({ children }) => {
  const { accessToken } = useAuth();
  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default ProtectedRoute;
