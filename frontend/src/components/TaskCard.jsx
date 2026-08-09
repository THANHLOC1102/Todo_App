import { cn, getDueDateStatus } from "@/lib/utils";
import { Card } from "./ui/card";
import { Button, Input } from "@base-ui/react";
import { Command, CommandGroup, CommandItem, CommandList } from "./ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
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
  Tag as TagIcon,
  Check,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";
import { priorityOptions } from "@/lib/data";
import { TASK_STATUS } from "@shared/constants";
const PRIORITY_ORDER = ["low", "medium", "high"];

// allTags: toàn bộ nhãn của user (để chọn gắn vào task), truyền từ HomePage.jsx xuống
const TaskCard = ({ task, index, handleTaskChanged, allTags = [] }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [updateTaskTitle, setUpdateTaskTitle] = useState(task.title || "");
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtask, setNewSubtask] = useState("");
  const [tagPickerOpen, setTagPickerOpen] = useState(false);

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

  const toggleStar = async () => {
    try {
      await api.put(`/tasks/${task._id}`, { isStarred: !task.isStarred });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi đánh dấu quan trọng", error);
      toast.error("Lỗi xảy ra khi đánh dấu quan trọng");
    }
  };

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

  // --- Subtask: nay là collection riêng, mỗi thao tác gọi API riêng thay vì gửi cả mảng ---
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.isDone).length;

  const addSubtask = async () => {
    if (!newSubtask.trim()) return;
    try {
      await api.post(`/tasks/${task._id}/subtasks`, {
        title: newSubtask.trim(),
      });
      setNewSubtask("");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi thêm việc con", error);
      toast.error("Lỗi xảy ra khi thêm việc con");
    }
  };

  const toggleSubtask = async (subtask) => {
    try {
      await api.patch(`/tasks/${task._id}/subtasks/${subtask._id}`, {
        isDone: !subtask.isDone,
      });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật việc con", error);
      toast.error("Lỗi xảy ra khi cập nhật việc con");
    }
  };

  const removeSubtask = async (subtask) => {
    try {
      await api.delete(`/tasks/${task._id}/subtasks/${subtask._id}`);
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi xóa việc con", error);
      toast.error("Lỗi xảy ra khi xóa việc con");
    }
  };

  // --- Nhãn (tag) gắn cho task: quan hệ nhiều-nhiều qua TaskTags ---
  const taskTags = task.tags || [];

  const toggleTag = async (tagId) => {
    const currentIds = taskTags.map((t) => t._id);
    const nextIds = currentIds.includes(tagId)
      ? currentIds.filter((id) => id !== tagId)
      : [...currentIds, tagId];
    try {
      await api.put(`/tasks/${task._id}/tags`, { tagIds: nextIds });
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi gắn nhãn", error);
      toast.error("Lỗi xảy ra khi gắn nhãn");
    }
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

          {/* hàng badge: priority + hạn chót + danh sách + nhãn + ngày tạo */}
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

            {/* Nhãn đã gắn */}
            {taskTags.map((tag) => (
              <span
                key={tag._id}
                className="px-2 py-0.5 rounded-full text-xs font-medium border"
                style={{
                  backgroundColor: `${tag.color}20`,
                  borderColor: `${tag.color}55`,
                  color: tag.color,
                }}
              >
                {tag.name}
              </span>
            ))}

            {/* Nút mở popover chọn/gắn nhãn */}
            <Popover open={tagPickerOpen} onOpenChange={setTagPickerOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  title="Gắn nhãn"
                >
                  <TagIcon className="size-3" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0">
                <Command>
                  <CommandList>
                    <CommandGroup>
                      {allTags.length === 0 && (
                        <div className="px-3 py-2 text-xs text-muted-foreground">
                          Bạn chưa có nhãn nào. Tạo nhãn ở ô thêm nhiệm vụ.
                        </div>
                      )}
                      {allTags.map((tag) => {
                        const selected = taskTags.some(
                          (t) => t._id === tag._id,
                        );
                        return (
                          <CommandItem
                            key={tag._id}
                            value={tag.name}
                            onSelect={() => toggleTag(tag._id)}
                          >
                            <span
                              className="inline-block size-2.5 rounded-full mr-1.5"
                              style={{ backgroundColor: tag.color }}
                            />
                            {tag.name}
                            <Check
                              className={cn(
                                "ml-auto",
                                selected ? "opacity-100" : "opacity-0",
                              )}
                            />
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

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
                  width: `${task.subtaskProgress ?? (completedSubtasks / subtasks.length) * 100}%`,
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
          {subtasks.map((sub) => (
            <div key={sub._id} className="flex items-center gap-2 group/sub">
              <button
                type="button"
                onClick={() => toggleSubtask(sub)}
                className={cn(
                  "flex-shrink-0",
                  sub.isDone ? "text-success" : "text-muted-foreground",
                )}
              >
                {sub.isDone ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <Circle className="size-4" />
                )}
              </button>
              <span
                className={cn(
                  "text-sm flex-1",
                  sub.isDone && "line-through text-muted-foreground",
                )}
              >
                {sub.title}
              </span>
              <button
                type="button"
                onClick={() => removeSubtask(sub)}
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
