import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Tính số ngày còn lại tới hạn chót và style tương ứng để hiển thị trên TaskCard
export function getDueDateStatus(dueDate) {
  if (!dueDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `Trễ ${Math.abs(diffDays)} ngày`, className: "text-destructive", isOverdue: true };
  }
  if (diffDays === 0) {
    return { label: "Hạn hôm nay", className: "text-destructive", isOverdue: false };
  }
  if (diffDays <= 2) {
    return { label: `Còn ${diffDays} ngày`, className: "text-amber-600 dark:text-amber-400", isOverdue: false };
  }
  return { label: `Còn ${diffDays} ngày`, className: "text-muted-foreground", isOverdue: false };
}