import jwt from "jsonwebtoken";

// accessToken: sống ngắn (15 phút) - dùng để gọi các API cần đăng nhập
export function generateAccessToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });
}

// refreshToken: sống dài (7 ngày) - chỉ dùng để xin cấp accessToken mới
export function generateRefreshToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
}
