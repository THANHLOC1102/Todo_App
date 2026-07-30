import List from "../model/List.js";

export const getAllLists = async (req, res) => {
  try {
    let lists = await List.find().sort({ createdAt: 1 });

    // Lần đầu tiên chạy app, tự tạo sẵn "Danh sách A" để người dùng có chỗ bắt đầu
    if (lists.length === 0) {
      const defaultList = await List.create({ name: "Danh sách A" });
      lists = [defaultList];
    }

    res.status(200).json(lists);
  } catch (error) {
    console.error("Lỗi khi gọi getAllLists", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const createList = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Tên danh sách không được để trống" });
    }
    const newList = await List.create({ name: name.trim() });
    res.status(201).json(newList);
  } catch (error) {
    console.error("Lỗi khi gọi createList", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const deleteList = async (req, res) => {
  try {
    const deletedList = await List.findByIdAndDelete(req.params.id);
    if (!deletedList) {
      return res.status(404).json({ message: "Danh sách không tồn tại" });
    }
    res.status(200).json(deletedList);
  } catch (error) {
    console.error("Lỗi khi gọi deleteList", error);
    res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
