import mongoose from "mongoose";
import Task from "../model/Task.js";
import { TASK_STATUS, TASK_PRIORITY, DEFAULT_PRIORITY } from "../../../shared/constants.js";

// Trọng số dùng để sắp xếp: có hạn chót > ưu tiên cao > trung bình > thấp
const PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 };

export const getAllTasks = async (req, res) => {
  const { filter = "today", search = "", listId = "", starred = "" } = req.query;
  const now = new Date();
  let startDate;

  switch (filter) {
    case "today": {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // 2025-08-24 00:00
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

  const query = {};
  if (startDate) query.createdAt = { $gte: startDate };
  if (search.trim()) {
    // escape ký tự đặc biệt regex để tránh lỗi/khai thác khi user gõ ký tự lạ
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.title = { $regex: escaped, $options: "i" };
  }
  // Lọc theo dấu sao (sidebar mục "Quan trọng")
  if (starred === "true") {
    query.isStarred = true;
  }
  // Lọc theo danh sách cụ thể (sidebar mục "Danh sách")
  if (listId && mongoose.Types.ObjectId.isValid(listId)) {
    query.listId = new mongoose.Types.ObjectId(listId);
  }

  try {
    const result = await Task.aggregate([
      { $match: query },
      {
        // Join sang collection "lists" để lấy tên danh sách hiển thị kèm task (khi xem ở Trang chủ)
        $lookup: {
          from: "lists",
          localField: "listId",
          foreignField: "_id",
          as: "listInfo",
        },
      },
      {
        $unwind: { path: "$listInfo", preserveNullAndEmptyArrays: true },
      },
      {
        // Tính thêm 2 trường tạm để dùng cho sắp xếp thông minh, không lưu vào DB
        $addFields: {
          listName: "$listInfo.name",
          hasDueDate: { $cond: [{ $ifNull: ["$dueDate", false] }, 0, 1] },
          priorityWeight: {
            $switch: {
              branches: [
                { case: { $eq: ["$priority", TASK_PRIORITY.HIGH] }, then: 0 },
                { case: { $eq: ["$priority", TASK_PRIORITY.LOW] }, then: 2 },
              ],
              default: 1, // medium hoặc task nhập bình thường (không đổi priority)
            },
          },
        },
      },
      { $project: { listInfo: 0 } },
      {
        $facet: {
          tasks: [
            {
              // Ưu tiên xếp: có hạn chót (sớm nhất trước) -> mức ưu tiên cao->thấp -> mới tạo/mới kéo lên trước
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

// Danh sách task sắp đến hạn (trong 2 ngày tới) hoặc đã trễ hạn, dùng cho chuông thông báo
export const getUpcomingTasks = async (req, res) => {
  try {
    const now = new Date();
    const twoDaysLater = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    const tasks = await Task.find({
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
      title,
      priority: priority || DEFAULT_PRIORITY,
      dueDate: dueDate || null,
      listId: listId || null,
      order: Date.now(), // task mới luôn có order lớn nhất -> nằm đầu tier của nó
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
    const { title, status, completedAt, priority, dueDate, isStarred, subtasks, listId } = req.body;
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      {
        title,
        status,
        completedAt,
        priority,
        dueDate,
        isStarred,
        subtasks,
        listId,
      },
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

// Nhận mảng [{ id, order }] sau khi user kéo-thả sắp xếp lại danh sách
export const reorderTasks = async (req, res) => {
  try {
    const { orderedTasks } = req.body; // [{ id, order }, ...]
    if (!Array.isArray(orderedTasks)) {
      return res.status(400).json({ message: "orderedTasks phải là mảng" });
    }

    const bulkOps = orderedTasks.map(({ id, order }) => ({
      updateOne: {
        filter: { _id: id },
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
    const deleteTask = await Task.findByIdAndDelete(req.params.id);

    if (!deleteTask) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }

    res.status(200).json(deleteTask);
  } catch (error) {
    console.error("Lỗi khi gọi deleteTask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};