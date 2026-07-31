import { cn, getDueDateStatus } from "@/lib/utils";
import { Card } from "./ui/card";
import { Button, Input } from "@base-ui/react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  SquarePen,
  Trash2,
  Star,
  ChevronDown,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";
import { priorityOptions } from "@/lib/data";
import { TASK_STATUS } from "@shared/constants";
const PRIORITY_ORDER = ["low", "medium", "high"];

const TaskCard = ({ task, index, handleTaskChanged }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [updateTaskTitle, setUpdateTaskTitle] = useState(task.title || "");
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtask, setNewSubtask] = useState("");

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      updateTask();
    }
  };

  const updateTask = async () => {
    try {
      setIsEditing(false);
      await api.put(`/tasks/${task._id}`, { title: updateTaskTitle });
      toast.success("Nhiệm vụ đã được cập nhật thành công");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật nhiệm vụ", error);
      toast.error("Lỗi xảy ra khi cập nhật nhiệm vụ");
    }
  };

  const deleteTask = async () => {
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success("Nhiệm vụ đã được xóa thành công");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi xóa nhiệm vụ", error);
      toast.error("Lỗi xảy ra khi xóa nhiệm vụ");
    }
  };

  const toggleTaskCompleteButton = async () => {
    try {
      if (task.status === TASK_STATUS.ACTIVE) {
        await api.put(`/tasks/${task._id}`, {
          status: TASK_STATUS.COMPLETE,
          completedAt: new Date().toISOString(),
        });
        toast.success(`Nhiệm vụ ${task.title} đã hoàn thành`);
      } else {
        await api.put(`/tasks/${task._id}`, {
          status: TASK_STATUS.ACTIVE,
          completedAt: null,
        });
        toast.success(`Nhiệm vụ ${task.title} đã được mở lại`);
      }
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật trạng thái nhiệm vụ", error);
      toast.error("Lỗi xảy ra khi cập nhật trạng thái nhiệm vụ");
    }
  };

  // Đánh dấu / bỏ đánh dấu task quan trọng
  const toggleStar = async () => {
    try {
      await api.put(`/tasks/${task._id}`, { isStarred: !task.isStarred });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi đánh dấu quan trọng", error);
      toast.error("Lỗi xảy ra khi đánh dấu quan trọng");
    }
  };

  // Bấm vào badge priority để chuyển vòng: low -> medium -> high -> low
  const cyclePriority = async () => {
    const currentIndex = PRIORITY_ORDER.indexOf(task.priority || "medium");
    const nextPriority =
      PRIORITY_ORDER[(currentIndex + 1) % PRIORITY_ORDER.length];
    try {
      await api.put(`/tasks/${task._id}`, { priority: nextPriority });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi đổi mức ưu tiên", error);
      toast.error("Lỗi xảy ra khi đổi mức ưu tiên");
    }
  };

  // --- Subtask (checklist con) ---
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  const persistSubtasks = async (nextSubtasks) => {
    try {
      await api.put(`/tasks/${task._id}`, { subtasks: nextSubtasks });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật subtask", error);
      toast.error("Lỗi xảy ra khi cập nhật subtask");
    }
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    const next = [...subtasks, { title: newSubtask.trim(), completed: false }];
    setNewSubtask("");
    persistSubtasks(next);
  };

  const toggleSubtask = (idx) => {
    const next = subtasks.map((s, i) =>
      i === idx ? { ...s, completed: !s.completed } : s,
    );
    persistSubtasks(next);
  };

  const removeSubtask = (idx) => {
    const next = subtasks.filter((_, i) => i !== idx);
    persistSubtasks(next);
  };

  const priorityMeta =
    priorityOptions.find((p) => p.value === (task.priority || "medium")) ||
    priorityOptions[1];
  const dueDateStatus = getDueDateStatus(task.dueDate);

  return (
    <Card
      className={cn(
        "p-4 bg-gradient-card border-0 shadow-custom-md hover:shadow-custom-lg transition-all duration-200 animate-fade-in group",
        task.status === TASK_STATUS.COMPLETE && "opacity-75",
      )}
    >
      <div className="flex items-center gap-3">
        {/* nút sao - đầu nhiệm vụ */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "flex-shrink-0 size-8 transition-colors",
            task.isStarred
              ? "text-amber-500 hover:text-amber-600"
              : "text-muted-foreground hover:text-amber-500",
          )}
          onClick={toggleStar}
        >
          <Star className={cn("size-4", task.isStarred && "fill-amber-500")} />
        </Button>

        {/* nút tròn hoàn thành */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "flex-shrink-0 size-8 rounded-full transition-all duration-200",
            task.status === TASK_STATUS.COMPLETE
              ? "text-success hover:text-success/80"
              : "text-muted-foreground hover:text-primary",
          )}
          onClick={toggleTaskCompleteButton}
        >
          {task.status === TASK_STATUS.COMPLETE ? (
            <CheckCircle2 className="size-5" />
          ) : (
            <Circle className="size-5" />
          )}
        </Button>

        {/* nội dung chính */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              placeholder="Cần phải làm gì?"
              className="flex-1 h-12 text-base border-border/50 focus:border-primary/50 focus:ring-primary/20"
              type="text"
              value={updateTaskTitle}
              onChange={(e) => setUpdateTaskTitle(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={() => {
                setIsEditing(false);
                setUpdateTaskTitle(task.title || "");
              }}
            />
          ) : (
            <p
              className={cn(
                "text-base transition-all duration-200",
                task.status === "complete"
                  ? "line-through text-muted-foreground"
                  : "text-foreground",
              )}
            >
              {task.title}
            </p>
          )}

          {/* hàng badge: priority + hạn chót + ngày tạo */}
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <button
              type="button"
              onClick={cyclePriority}
              title="Bấm để đổi mức ưu tiên"
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-medium border transition-colors",
                priorityMeta.className,
              )}
            >
              {priorityMeta.label}
            </button>

            {dueDateStatus && (
              <span
                className={cn(
                  "text-xs font-medium flex items-center gap-1",
                  dueDateStatus.className,
                )}
              >
                <Calendar className="size-3" />
                {dueDateStatus.label}
              </span>
            )}
            {task.listName && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                {task.listName}
              </span>
            )}

            <span className="text-xs text-muted-foreground">
              Tạo {new Date(task.createdAt).toLocaleDateString()}
            </span>

            {subtasks.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSubtasks((prev) => !prev)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {showSubtasks ? (
                  <ChevronDown className="size-3" />
                ) : (
                  <ChevronRight className="size-3" />
                )}
                {completedSubtasks}/{subtasks.length} việc con
              </button>
            )}
          </div>

          {subtasks.length > 0 && (
            <div className="h-1 mt-1.5 w-full max-w-40 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-success transition-all duration-300"
                style={{
                  width: `${(completedSubtasks / subtasks.length) * 100}%`,
                }}
              />
            </div>
          )}
        </div>

        {/* edit + xóa */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="hidden gap-1 group-hover:inline-flex animate-slide-up">
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-info"
              onClick={() => {
                setIsEditing(true);
                setUpdateTaskTitle(task.title || "");
              }}
            >
              <SquarePen className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-destructive"
              onClick={deleteTask}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* checklist con */}
      {showSubtasks && (
        <div className="pl-11 mt-3 space-y-2 border-t border-border/50 pt-3">
          {subtasks.map((sub, idx) => (
            <div key={idx} className="flex items-center gap-2 group/sub">
              <button
                type="button"
                onClick={() => toggleSubtask(idx)}
                className={cn(
                  "flex-shrink-0",
                  sub.completed ? "text-success" : "text-muted-foreground",
                )}
              >
                {sub.completed ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <Circle className="size-4" />
                )}
              </button>
              <span
                className={cn(
                  "text-sm flex-1",
                  sub.completed && "line-through text-muted-foreground",
                )}
              >
                {sub.title}
              </span>
              <button
                type="button"
                onClick={() => removeSubtask(idx)}
                className="opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}

          <div className="flex items-center gap-2">
            <Plus className="size-4 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubtask()}
              placeholder="Thêm việc con..."
              className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>
      )}

      {/* nút mở checklist con khi task chưa có subtask nào */}
      {subtasks.length === 0 && !showSubtasks && (
        <button
          type="button"
          onClick={() => setShowSubtasks(true)}
          className="pl-11 mt-2 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
        >
          <Plus className="size-3" /> Thêm việc con
        </button>
      )}
    </Card>
  );
};

export default TaskCard;
