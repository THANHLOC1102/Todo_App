import { Search, X } from "lucide-react";
import { Input } from "@base-ui/react";
import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";

// searchTerm được debounce 400ms trước khi báo lên HomePage.jsx để gọi API
// -> gõ liên tục không làm bắn request liên tục, chỉ gọi khi người dùng ngừng gõ
const SearchBar = ({ onSearchChange }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  useEffect(() => {
    onSearchChange(debouncedSearchTerm);
  }, [debouncedSearchTerm, onSearchChange]);

  return (
    <div className="relative">
      <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Tìm nhiệm vụ theo tên..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="h-10 pl-9 pr-9 text-sm bg-slate-50 dark:bg-white/5 border-border/50 focus:border-primary/50 focus:ring-primary/20 w-full rounded-lg outline-none"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={() => setSearchTerm("")}
          className="absolute -translate-y-1/2 right-3 top-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
