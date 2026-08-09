import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    type: {
      type: String,
      enum: ["due_soon", "overdue"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// 1 task không bị tạo trùng 2 thông báo cùng loại (due_soon / overdue)
notificationSchema.index({ taskId: 1, type: 1 }, { unique: true });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
