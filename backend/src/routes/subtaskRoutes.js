import express from "express";
import {
  getSubtasks,
  createSubtask,
  updateSubtask,
  deleteSubtask,
} from "../controller/subtaskController.js";

// mergeParams: true để router con đọc được :taskId từ router cha (taskRouters.js)
const router = express.Router({ mergeParams: true });

router.get("/", getSubtasks);
router.post("/", createSubtask);
router.patch("/:subtaskId", updateSubtask);
router.delete("/:subtaskId", deleteSubtask);

export default router;
