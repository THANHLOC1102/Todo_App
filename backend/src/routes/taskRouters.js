import express from "express"
import { getAllTasks, createTask, updateTask, deleteTask, reorderTasks, getUpcomingTasks } from "../controller/taskController.js"
const router = express.Router()

router.get("/upcoming", getUpcomingTasks) // đặt trước "/" để rõ ràng, không bắt buộc nhưng an toàn
router.get("/", getAllTasks)
router.post("/", createTask)
router.put("/reorder", reorderTasks) // phải đứng trước "/:id" để không bị hiểu nhầm "reorder" là id
router.put("/:id", updateTask)
router.delete("/:id", deleteTask)

export default router