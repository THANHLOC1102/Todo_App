import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.notifications);
    } catch (error) {
      console.error("Lỗi khi lấy thông báo", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // tự động làm mới mỗi 5 phút, không cần reload trang
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
    } catch (error) {
      console.error("Lỗi khi đánh dấu đã đọc", error);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Thông báo"
        >
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute flex items-center justify-center text-white bg-destructive rounded-full -top-0.5 -right-0.5 size-4 text-[10px] font-medium">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-3 text-sm font-semibold border-b border-border">
          Thông báo
        </div>
        {notifications.length === 0 ? (
          <div className="p-4 text-sm text-center text-muted-foreground">
            Không có thông báo nào 🎉
          </div>
        ) : (
          <div className="overflow-y-auto max-h-72">
            {notifications.map((noti) => (
              <button
                key={noti._id}
                type="button"
                onClick={() => markAsRead(noti._id)}
                className={cn(
                  "w-full px-3 py-2.5 text-left border-b border-border/50 last:border-0 hover:bg-muted/50 transition-colors",
                  !noti.isRead && "bg-primary/5",
                )}
              >
                <p className="text-sm text-foreground">{noti.message}</p>
                <p
                  className={cn(
                    "text-xs mt-0.5 font-medium",
                    noti.type === "overdue"
                      ? "text-destructive"
                      : "text-amber-500",
                  )}
                >
                  {noti.type === "overdue" ? "Đã quá hạn" : "Sắp đến hạn"}
                  {!noti.isRead && " · chưa đọc"}
                </p>
              </button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
