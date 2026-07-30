import { useEffect, useState } from "react";

// Trả về giá trị "value" nhưng chỉ cập nhật sau khi người dùng ngừng gõ "delay" ms
// Dùng cho search bar để tránh gọi API liên tục theo mỗi ký tự gõ
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
