import mongoose from "mongoose";
import { TASK_STATUS, TASK_PRIORITY, DEFAULT_STATUS, DEFAULT_PRIORITY } from "../../../shared/constants.js";
const taskSchema = new mongoose.Schema(
    {
        title:{
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum : Object.values(TASK_STATUS),
            default : DEFAULT_STATUS,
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
            enum: Object.values(TASK_PRIORITY),
            default: DEFAULT_PRIORITY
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