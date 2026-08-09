import express from "express";
import { setTaskTags } from "../controller/tagController.js";

// mergeParams: true để đọc được :taskId từ router cha (taskRouters.js)
const router = express.Router({ mergeParams: true });

// PUT /api/tasks/:taskId/tags  body: { tagIds: [...] } -> danh sách nhãn cuối cùng của task
router.put("/", setTaskTags);

export default router;
