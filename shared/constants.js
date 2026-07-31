// File này dùng chung cho cả backend (Node ESM) lẫn frontend (Vite, qua alias @shared)
// Mục đích: tránh lặp lại giá trị "active"/"complete"/"low"/"medium"/"high" ở 2 nơi
// -> tránh lỗi lệch giá trị giữa 2 phía (như từng gặp với completeAt/completedAt)

export const TASK_STATUS = {
  ACTIVE: "active",
  COMPLETE: "complete",
};

export const TASK_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

export const DEFAULT_STATUS = TASK_STATUS.ACTIVE;
export const DEFAULT_PRIORITY = TASK_PRIORITY.MEDIUM;