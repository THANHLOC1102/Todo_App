import express from "express"
import taskRouters from "./routes/taskRouters.js"
import listRouters from "./routes/listRouters.js"
import { connect } from "mongoose"
import { connectDB } from "./config/db.js"
import dotenv from "dotenv"
import cors from "cors"
dotenv.config()
const PORT = process.env.PORT || 5001
const app = express()   

//middleware
app.use(express.json()) // Middleware để phân tích JSON từ body của yêu cầu
app.use(cors({origin: "http://localhost:5173"})) // Middleware để cho phép truy cập từ frontend

app.use("/api/tasks", taskRouters)
app.use("/api/lists", listRouters)

connectDB().then(() => {
  app.listen(PORT, () => {
  console.log(`Server đang chạy trên cổng ${PORT}`)
  })
});


