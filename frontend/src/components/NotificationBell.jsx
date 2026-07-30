import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import api from "@/lib/axios";
import { getDueDateStatus, cn } from "@/lib/utils";

const NotificationBell = () => {
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [open, setOpen] = useState(false);

  // Chỉ đếm task thật sự cần chú ý: còn active và chưa quá hạn.
  // Task quá hạn/đã hoàn thành vẫn hiện trong danh sách nhưng không cộng vào số đỏ.
  const urgentCount = upcomingTasks.filter((task) => {
    if (task.status !== "active") return false;
    const status = getDueDateStatus(task.dueDate);
    return status && !status.isOverdue;
  }).length;

  const fetchUpcoming = async () => {
    try {
      const res = await api.get("/tasks/upcoming");
      setUpcomingTasks(res.data.tasks);
    } catch (error) {
      console.error("Lỗi khi lấy thông báo sắp đến hạn", error);
    }
  };

  useEffect(() => {
    fetchUpcoming();
    // tự động làm mới mỗi 5 phút, không cần reload trang
    const interval = setInterval(fetchUpcoming, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Thông báo hạn chót"
        >
          <Bell className="size-5" />
          {urgentCount > 0 && (
            <span className="absolute flex items-center justify-center text-white bg-destructive rounded-full -top-0.5 -right-0.5 size-4 text-[10px] font-medium">
              {urgentCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-3 text-sm font-semibold border-b border-border">
          Nhiệm vụ sắp đến hạn
        </div>
        {upcomingTasks.length === 0 ? (
          <div className="p-4 text-sm text-center text-muted-foreground">
            Không có nhiệm vụ nào sắp đến hạn 🎉
          </div>
        ) : (
          <div className="overflow-y-auto max-h-72">
            {upcomingTasks.map((task) => {
              const status =
                task.status === "complete"
                  ? { label: "Đã hoàn thành", className: "text-success" }
                  : getDueDateStatus(task.dueDate);
              return (
                <div
                  key={task._id}
                  className="px-3 py-2.5 border-b border-border/50 last:border-0"
                >
                  <p className="text-sm text-foreground truncate">
                    {task.title}
                  </p>
                  {status && (
                    <p
                      className={cn(
                        "text-xs mt-0.5 font-medium",
                        status.className,
                      )}
                    >
                      {status.label}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
