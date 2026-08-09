import express from "express"
import taskRouters from "./routes/taskRouters.js"
import listRouters from "./routes/listRouters.js"
import authRoutes from "./routes/authRoutes.js"
import tagRoutes from "./routes/tagRoutes.js"
import notificationRoutes from "./routes/notificationRoutes.js"
import verifyToken from "./middleware/authMiddleware.js"
import { connect } from "mongoose"
import { connectDB } from "./config/db.js"
import dotenv from "dotenv"
import cors from "cors"
import path from "path"


dotenv.config()
const PORT = process.env.PORT || 5001
const __dirname = path.resolve() // Lấy đường dẫn tuyệt đối của thư mục hiện tại
const app = express()   

//middleware
app.use(express.json()) // Middleware để phân tích JSON từ body của yêu cầu
if (process.env.NODE_ENV !== "production") {
    app.use(cors({origin: "http://localhost:5173"})) // Middleware để cho phép truy cập từ frontend
}

// /api/auth KHÔNG cần đăng nhập (register/login/refresh/logout)
app.use("/api/auth", authRoutes)

// Các route còn lại cần đăng nhập (taskRouters/listRouters tự app.use(verifyToken) bên trong)
app.use("/api/tasks", taskRouters)
app.use("/api/lists", listRouters)
app.use("/api/tags", verifyToken, tagRoutes)
app.use("/api/notifications", verifyToken, notificationRoutes)

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist"))) // Đặt thư mục chứa các tệp tĩnh của frontend

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html")) // Trả về tệp index.html cho tất cả các yêu cầu không khớp với API
});
}

connectDB().then(() => {
  app.listen(PORT, () => {
  console.log(`Server đang chạy trên cổng ${PORT}`)
  })
});
