import mongoose from "mongoose";

// Collection trung gian hiện thực quan hệ nhiều--nhiều giữa Task và Tag
const taskTagSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true,
    index: true,
  },
  tagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tag",
    required: true,
    index: true,
  },
});

// 1 task không gắn trùng 1 nhãn 2 lần
taskTagSchema.index({ taskId: 1, tagId: 1 }, { unique: true });

const TaskTag = mongoose.model("TaskTag", taskTagSchema);
export default TaskTag;
