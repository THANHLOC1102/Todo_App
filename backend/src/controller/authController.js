import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../model/User.js";
import RefreshToken from "../model/RefreshToken.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateTokens.js";

// Băm refresh token trước khi lưu DB (không lưu plain-text), giống nguyên tắc lưu mật khẩu
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập đủ tên, email và mật khẩu." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự." });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Email không đúng định dạng." });
    }

    const existed = await User.findOne({ email: email.toLowerCase() });
    if (existed) {
      return res.status(400).json({ message: "Email này đã được đăng ký." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({
      message: "Đăng ký thành công.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Lỗi khi gọi register", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu." });
    }

    // .select("+passwordHash") vì schema đã đánh dấu select: false mặc định
    const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");

    // Cố tình dùng chung 1 thông báo lỗi cho cả 2 trường hợp (email sai / mật khẩu sai)
    // để tránh lộ thông tin email nào đã tồn tại trong hệ thống.
    const genericError = { message: "Email hoặc mật khẩu không đúng." };
    if (!user) return res.status(401).json(genericError);

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json(genericError);

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    await RefreshToken.create({
      userId: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 ngày
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(200).json({
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Lỗi khi gọi login", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: "Thiếu refreshToken." });
    }

    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({ message: "refreshToken không hợp lệ hoặc đã hết hạn." });
    }

    // Kiểm tra refresh token còn tồn tại trong DB (chưa bị thu hồi/đăng xuất)
    const stored = await RefreshToken.findOne({
      userId: payload.userId,
      tokenHash: hashToken(refreshToken),
    });
    if (!stored) {
      return res.status(401).json({ message: "refreshToken đã bị thu hồi." });
    }

    const newAccessToken = generateAccessToken(payload.userId);
    res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    console.error("Lỗi khi gọi refresh", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Thiếu refreshToken." });
    }
    await RefreshToken.deleteOne({ tokenHash: hashToken(refreshToken) });
    res.status(200).json({ message: "Đã đăng xuất." });
  } catch (error) {
    console.error("Lỗi khi gọi logout", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
