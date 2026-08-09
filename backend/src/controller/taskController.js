import mongoose from "mongoose";
import Task from "../model/Task.js";
import Subtask from "../model/Subtask.js";
import TaskTag from "../model/TaskTag.js";
import { TASK_STATUS, TASK_PRIORITY, DEFAULT_PRIORITY } from "../../../shared/constants.js";

// Trọng số dùng để sắp xếp: có hạn chót > ưu tiên cao > trung bình > thấp
const PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 };

export const getAllTasks = async (req, res) => {
  const { filter = "today", search = "", listId = "", starred = "", tagId = "" } = req.query;
  const now = new Date();
  let startDate;

  switch (filter) {
    case "today": {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    }
    case "week": {
      const mondayDate =
        now.getDate() - (now.getDay() - 1) - (now.getDay() === 0 ? 7 : 0);
      startDate = new Date(now.getFullYear(), now.getMonth(), mondayDate);
      break;
    }
    case "month": {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    }
    case "all":
    default: {
      startDate = null;
    }
  }

  // Luôn lọc theo userId của người gọi (cách ly dữ liệu giữa các người dùng)
  const query = { userId: new mongoose.Types.ObjectId(req.userId) };
  if (startDate) query.createdAt = { $gte: startDate };
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.title = { $regex: escaped, $options: "i" };
  }
  if (starred === "true") {
    query.isStarred = true;
  }
  if (listId && mongoose.Types.ObjectId.isValid(listId)) {
    query.listId = new mongoose.Types.ObjectId(listId);
  }

  // Lọc theo nhãn (tag): tìm trước danh sách taskId có gắn tagId này qua TaskTags
  if (tagId && mongoose.Types.ObjectId.isValid(tagId)) {
    const taskIdsWithTag = await TaskTag.find({ tagId }).distinct("taskId");
    query._id = { $in: taskIdsWithTag };
  }

  try {
    const result = await Task.aggregate([
      { $match: query },
      {
        // Join sang "lists" để lấy tên danh sách hiển thị kèm task
        $lookup: {
          from: "lists",
          localField: "listId",
          foreignField: "_id",
          as: "listInfo",
        },
      },
      { $unwind: { path: "$listInfo", preserveNullAndEmptyArrays: true } },
      {
        // Join sang "subtasks" để tính tiến độ % hoàn thành ngay tại tầng database
        $lookup: {
          from: "subtasks",
          localField: "_id",
          foreignField: "taskId",
          as: "subtasks",
        },
      },
      {
        // Join sang "tasktags" -> "tags" để lấy danh sách nhãn của task
        $lookup: {
          from: "tasktags",
          localField: "_id",
          foreignField: "taskId",
          as: "taskTagLinks",
        },
      },
      {
        $lookup: {
          from: "tags",
          localField: "taskTagLinks.tagId",
          foreignField: "_id",
          as: "tags",
        },
      },
      {
        // Tính các trường tạm phục vụ sắp xếp/hiển thị, không lưu vào DB
        $addFields: {
          listName: "$listInfo.name",
          hasDueDate: { $cond: [{ $ifNull: ["$dueDate", false] }, 0, 1] },
          priorityWeight: {
            $switch: {
              branches: [
                { case: { $eq: ["$priority", TASK_PRIORITY.HIGH] }, then: 0 },
                { case: { $eq: ["$priority", TASK_PRIORITY.LOW] }, then: 2 },
              ],
              default: 1,
            },
          },
          subtaskProgress: {
            $cond: [
              { $eq: [{ $size: "$subtasks" }, 0] },
              null,
              {
                $round: [
                  {
                    $multiply: [
                      {
                        $divide: [
                          {
                            $size: {
                              $filter: {
                                input: "$subtasks",
                                cond: { $eq: ["$$this.isDone", true] },
                              },
                            },
                          },
                          { $size: "$subtasks" },
                        ],
                      },
                      100,
                    ],
                  },
                  0,
                ],
              },
            ],
          },
        },
      },
      { $project: { listInfo: 0, taskTagLinks: 0 } },
      {
        $facet: {
          tasks: [
            {
              $sort: {
                hasDueDate: 1,
                dueDate: 1,
                priorityWeight: 1,
                order: -1,
              },
            },
          ],
          activeCount: [{ $match: { status: TASK_STATUS.ACTIVE } }, { $count: "count" }],
          completeCount: [{ $match: { status: TASK_STATUS.COMPLETE } }, { $count: "count" }],
        },
      },
    ]);

    const tasks = result[0].tasks;
    const activeCount = result[0].activeCount[0]?.count || 0;
    const completeCount = result[0].completeCount[0]?.count || 0;

    res.status(200).json({ tasks, activeCount, completeCount });
  } catch (error) {
    console.error("Lỗi khi gọi getAllTasks", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

// Danh sách task sắp đến hạn (trong 2 ngày tới) hoặc đã trễ hạn của user hiện tại, dùng cho chuông thông báo
// (Từ khi có collection Notifications riêng, chuông thông báo nên gọi GET /api/notifications thay vì API này -
//  giữ lại API này để không phá vỡ chỗ khác nếu bạn còn dùng, có thể xoá sau khi đã chuyển hẳn qua Notifications)
export const getUpcomingTasks = async (req, res) => {
  try {
    const now = new Date();
    const twoDaysLater = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    const tasks = await Task.find({
      userId: req.userId,
      dueDate: { $ne: null, $lte: twoDaysLater },
    }).sort({ dueDate: 1 });

    res.status(200).json({ tasks });
  } catch (error) {
    console.error("Lỗi khi gọi getUpcomingTasks", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, priority, dueDate, listId } = req.body;
    const task = new Task({
      userId: req.userId,
      title,
      priority: priority || DEFAULT_PRIORITY,
      dueDate: dueDate || null,
      listId: listId || null,
      order: Date.now(),
    });

    const newTask = await task.save();
    res.status(201).json(newTask);
  } catch (error) {
    console.error("Lỗi khi gọi createTask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const updateTask = async (req, res) => {
  try {
    // Bỏ "subtasks" khỏi payload cập nhật trực tiếp vì đã tách collection riêng
    // (subtask nay được CRUD qua /api/tasks/:taskId/subtasks, xem controller/subtaskController.js)
    const { title, status, completedAt, priority, dueDate, isStarred, listId } = req.body;
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { title, status, completedAt, priority, dueDate, isStarred, listId },
      { new: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    console.error("Lỗi khi gọi updateTask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const reorderTasks = async (req, res) => {
  try {
    const { orderedTasks } = req.body;
    if (!Array.isArray(orderedTasks)) {
      return res.status(400).json({ message: "orderedTasks phải là mảng" });
    }

    const bulkOps = orderedTasks.map(({ id, order }) => ({
      updateOne: {
        filter: { _id: id, userId: req.userId },
        update: { order },
      },
    }));

    await Task.bulkWrite(bulkOps);
    res.status(200).json({ message: "Đã cập nhật thứ tự" });
  } catch (error) {
    console.error("Lỗi khi gọi reorderTasks", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if (!deletedTask) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }

    // Dọn dữ liệu liên đới ở 2 collection con để tránh rác trong DB
    await Subtask.deleteMany({ taskId: req.params.id });
    await TaskTag.deleteMany({ taskId: req.params.id });

    res.status(200).json(deletedTask);
  } catch (error) {
    console.error("Lỗi khi gọi deleteTask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
