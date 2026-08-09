import jwt from "jsonwebtoken";

/**
 * verifyToken: gắn vào các router cần đăng nhập (tasks, lists, tags, notifications).
 * Đọc header "Authorization: Bearer <accessToken>", giải mã JWT,
 * gắn req.userId để controller phía sau dùng lọc dữ liệu theo đúng chủ sở hữu.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    return res.status(401).json({ message: "Chưa đăng nhập (thiếu token)." });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn." });
    }
    req.userId = payload.userId;
    next();
  });
};

export default verifyToken;
