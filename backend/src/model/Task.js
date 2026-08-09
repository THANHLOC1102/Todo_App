import mongoose from "mongoose";
import { TASK_STATUS, TASK_PRIORITY, DEFAULT_STATUS, DEFAULT_PRIORITY } from "../../../shared/constants.js";

/**
 * GHI CHÚ THAY ĐỔI so với bản cũ:
 * - Thêm "userId" (bắt buộc) để cách ly dữ liệu giữa các người dùng sau khi có đăng nhập.
 * - Bỏ mảng "subtasks" nhúng trực tiếp trong Task -> tách thành collection riêng
 *   (xem model/Subtask.js) để dễ mở rộng thống kê tiến độ và truy vấn độc lập.
 *   Nếu DB cũ của bạn đã có task với field "subtasks" là mảng, các task đó vẫn
 *   chạy bình thường (Mongoose chỉ đơn giản không đọc field thừa này nữa) -
 *   subtask cũ sẽ không tự động chuyển sang collection mới, coi như dữ liệu test cũ.
 */
const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: DEFAULT_STATUS,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: DEFAULT_PRIORITY,
    },
    isStarred: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    listId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "List",
      default: null,
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

const Task = mongoose.model("Task", taskSchema);
export default Task;
