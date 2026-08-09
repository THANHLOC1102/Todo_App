import Tag from "../model/Tag.js";
import TaskTag from "../model/TaskTag.js";

export const getAllTags = async (req, res) => {
  try {
    const tags = await Tag.find({ userId: req.userId }).sort({ name: 1 });
    res.status(200).json(tags);
  } catch (error) {
    console.error("Lỗi khi gọi getAllTags", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const createTag = async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Tên nhãn không được để trống" });
    }
    const tag = await Tag.create({
      userId: req.userId,
      name: name.trim(),
      color: color || undefined,
    });
    res.status(201).json(tag);
  } catch (error) {
    console.error("Lỗi khi gọi createTag", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const deleteTag = async (req, res) => {
  try {
    const deleted = await Tag.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ message: "Nhãn không tồn tại" });
    }
    // dọn hết liên kết trong bảng trung gian TaskTags
    await TaskTag.deleteMany({ tagId: req.params.id });
    res.status(200).json(deleted);
  } catch (error) {
    console.error("Lỗi khi gọi deleteTag", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

// PUT /api/tasks/:taskId/tags  -> gắn/gỡ nhãn cho 1 task, body: { tagIds: [...] } (danh sách nhãn cuối cùng)
export const setTaskTags = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { tagIds = [] } = req.body;

    await TaskTag.deleteMany({ taskId });
    if (tagIds.length > 0) {
      await TaskTag.insertMany(tagIds.map((tagId) => ({ taskId, tagId })));
    }
    res.status(200).json({ message: "Đã cập nhật nhãn cho nhiệm vụ" });
  } catch (error) {
    console.error("Lỗi khi gọi setTaskTags", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
