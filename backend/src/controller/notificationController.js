import Task from "../model/Task.js";
import Notification from "../model/Notification.js";
import { TASK_STATUS } from "../../../shared/constants.js";

/**
 * Quét các task active có hạn chót trong 2 ngày tới hoặc đã quá hạn của user hiện tại,
 * ghi (upsert) thành bản ghi Notification nếu chưa có -> tránh tạo trùng thông báo
 * mỗi lần bấm chuông (đã có unique index {taskId, type} ở model).
 * Được gọi ngay trước khi trả danh sách thông báo cho client (đơn giản, không cần cron riêng).
 */
const syncNotifications = async (userId) => {
  const now = new Date();
  const twoDaysLater = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

  const tasks = await Task.find({
    userId,
    status: TASK_STATUS.ACTIVE,
    dueDate: { $ne: null, $lte: twoDaysLater },
  });

  for (const task of tasks) {
    const type = task.dueDate < now ? "overdue" : "due_soon";
    const message =
      type === "overdue"
        ? `Nhiệm vụ "${task.title}" đã quá hạn`
        : `Nhiệm vụ "${task.title}" sắp đến hạn`;

    try {
      await Notification.findOneAndUpdate(
        { taskId: task._id, type },
        { $setOnInsert: { userId, taskId: task._id, type, message } },
        { upsert: true }
      );
    } catch (e) {
      // race condition hiếm gặp với unique index -> bỏ qua, lần sync sau sẽ ổn
    }
  }
};

export const getNotifications = async (req, res) => {
  try {
    await syncNotifications(req.userId);

    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ notifications });
  } catch (error) {
    console.error("Lỗi khi gọi getNotifications", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const noti = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isRead: true },
      { new: true }
    );
    if (!noti) {
      return res.status(404).json({ message: "Thông báo không tồn tại" });
    }
    res.status(200).json(noti);
  } catch (error) {
    console.error("Lỗi khi gọi markNotificationRead", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
