import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
    {
        title:{
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum : ["active", "complete"],
            default : "active",
        },
        completedAt: {
            type: Date,
            default: null
        },
        dueDate: {
            type: Date,
            default: null
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium"
        },
        isStarred: {
            type: Boolean,
            default: false
        },
        order: {
            type: Number,
            default: 0
        },
        subtasks: {
            type: [
                {
                    title: { type: String, required: true, trim: true },
                    completed: { type: Boolean, default: false }
                }
            ],
            default: []
        },
        listId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "List",
            default: null
        },
    },
    {
        timestamps: true, // Tự động thêm createdAt và updatedAt
    }
)

const Task = mongoose.model("Task", taskSchema);
export default Task;