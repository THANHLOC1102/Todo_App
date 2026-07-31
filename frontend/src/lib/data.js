import { TASK_PRIORITY } from "@shared/constants";


export const FilterType = {
  all: "tất cả",
  active: "đang làm",
  completed: "hoàn thành",
};
export const options = [
  {
    value: "today",
    label: "Hôm nay",
  },
  {
    value: "week",
    label: "Tuần này",
  },
  {
    value: "month",
    label: "Tháng này",
  },
  {
    value: "all",
    label: "Tất cả",
  },
];

export const visibleTaskLimit = 4;

export const priorityOptions = [
  { value: TASK_PRIORITY.LOW, label: "Thấp", className: "bg-muted text-muted-foreground border-border" },
  { value: TASK_PRIORITY.MEDIUM, label: "Trung bình", className: "bg-accent text-accent-foreground border-info/20" },
  { value: TASK_PRIORITY.HIGH, label: "Cao", className: "bg-destructive/10 text-destructive border-destructive/20" },
];