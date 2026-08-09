import Subtask from "../model/Subtask.js";

export const getSubtasks = async (req, res) => {
  try {
    const subtasks = await Subtask.find({ taskId: req.params.taskId }).sort({ order: 1 });
    res.status(200).json(subtasks);
  } catch (error) {
    console.error("Lỗi khi gọi getSubtasks", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const createSubtask = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Tên việc con không được để trống" });
    }
    const subtask = await Subtask.create({
      taskId: req.params.taskId,
      title: title.trim(),
      order: Date.now(),
    });
    res.status(201).json(subtask);
  } catch (error) {
    console.error("Lỗi khi gọi createSubtask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

// PATCH /api/tasks/:taskId/subtasks/:subtaskId  -> đổi tên hoặc toggle isDone
export const updateSubtask = async (req, res) => {
  try {
    const { title, isDone } = req.body;
    const update = {};
    if (title !== undefined) update.title = title;
    if (isDone !== undefined) update.isDone = isDone;

    const subtask = await Subtask.findOneAndUpdate(
      { _id: req.params.subtaskId, taskId: req.params.taskId },
      update,
      { new: true }
    );
    if (!subtask) {
      return res.status(404).json({ message: "Việc con không tồn tại" });
    }
    res.status(200).json(subtask);
  } catch (error) {
    console.error("Lỗi khi gọi updateSubtask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const deleteSubtask = async (req, res) => {
  try {
    const deleted = await Subtask.findOneAndDelete({
      _id: req.params.subtaskId,
      taskId: req.params.taskId,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Việc con không tồn tại" });
    }
    res.status(200).json(deleted);
  } catch (error) {
    console.error("Lỗi khi gọi deleteSubtask", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
