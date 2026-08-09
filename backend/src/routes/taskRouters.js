import express from "express";
import {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
  getUpcomingTasks,
} from "../controller/taskController.js";
import verifyToken from "../middleware/authMiddleware.js";
import subtaskRoutes from "./subtaskRoutes.js";
import taskTagRoutes from "./taskTagRoutes.js";

const router = express.Router();

// Mọi route bên dưới đều yêu cầu đăng nhập (đọc req.userId từ token)
router.use(verifyToken);

router.get("/upcoming", getUpcomingTasks); // đặt trước "/" để rõ ràng, không bắt buộc nhưng an toàn
router.get("/", getAllTasks);
router.post("/", createTask);
router.put("/reorder", reorderTasks); // phải đứng trước "/:id" để không bị hiểu nhầm "reorder" là id
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

// Route lồng nhau: /api/tasks/:taskId/subtasks , /api/tasks/:taskId/tags
router.use("/:taskId/subtasks", subtaskRoutes);
router.use("/:taskId/tags", taskTagRoutes);

export default router;
