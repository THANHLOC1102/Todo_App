import { useState } from "react";
import { Home, Star, ListTodo, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NavButton = ({ active, icon: Icon, label, onClick, count }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left",
      active
        ? "bg-primary/15 text-primary"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
    )}
  >
    <Icon className="size-4 flex-shrink-0" />
    <span className="flex-1 truncate">{label}</span>
    {typeof count === "number" && (
      <span className="text-xs text-muted-foreground">{count}</span>
    )}
  </button>
);

const Sidebar = ({ activeView, onSelectView, lists, onAddList }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newListName, setNewListName] = useState("");

  const submitNewList = () => {
    if (newListName.trim()) {
      onAddList(newListName.trim());
    }
    setNewListName("");
    setIsAdding(false);
  };

  return (
    <aside className="hidden md:flex flex-col w-60 h-full flex-shrink-0 bg-sidebar text-sidebar-foreground border-r border-sidebar-border p-4 gap-6">
      <div className="text-lg font-bold text-transparent bg-primary bg-clip-text px-1">
        TodoX
      </div>

      <nav className="flex flex-col gap-1">
        <NavButton
          active={activeView.type === "home"}
          icon={Home}
          label="Trang chủ"
          onClick={() => onSelectView({ type: "home" })}
        />
        <NavButton
          active={activeView.type === "starred"}
          icon={Star}
          label="Quan trọng"
          onClick={() => onSelectView({ type: "starred" })}
        />
      </nav>

      <div className="flex flex-col flex-1 min-h-0 gap-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold tracking-wide uppercase text-sidebar-foreground/50">
            Danh sách
          </span>
          <button
            type="button"
            onClick={() => setIsAdding((prev) => !prev)}
            className="text-sidebar-foreground/50 hover:text-sidebar-foreground"
            aria-label="Thêm danh sách mới"
          >
            {isAdding ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
          </button>
        </div>

        {isAdding && (
          <input
            autoFocus
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitNewList()}
            onBlur={submitNewList}
            placeholder="Tên danh sách..."
            className="mx-1 mb-1 h-8 rounded-md border border-sidebar-border bg-transparent px-2 text-sm text-sidebar-foreground outline-none focus-visible:border-primary"
          />
        )}

        <div className="flex flex-col gap-1 overflow-y-auto">
          {lists.map((list) => (
            <NavButton
              key={list._id}
              active={activeView.type === "list" && activeView.listId === list._id}
              icon={ListTodo}
              label={list.name}
              onClick={() => onSelectView({ type: "list", listId: list._id, name: list.name })}
            />
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
