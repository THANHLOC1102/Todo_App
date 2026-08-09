import { useState } from "react";
import { Home, Star, ListTodo, Plus, X, Tag as TagIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const NavButton = ({ active, icon: Icon, label, onClick, count, dotColor }) => (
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
    {dotColor ? (
      <span
        className="flex-shrink-0 rounded-full size-3"
        style={{ backgroundColor: dotColor }}
      />
    ) : (
      <Icon className="size-4 flex-shrink-0" />
    )}
    <span className="flex-1 truncate">{label}</span>
    {typeof count === "number" && (
      <span className="text-xs text-muted-foreground">{count}</span>
    )}
  </button>
);

// tags, onAddTag: MỚI - danh sách nhãn của user + callback tạo nhãn mới
const Sidebar = ({
  activeView,
  onSelectView,
  lists,
  onAddList,
  tags = [],
  onAddTag,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState("");

  const submitNewList = () => {
    if (newListName.trim()) {
      onAddList(newListName.trim());
    }
    setNewListName("");
    setIsAdding(false);
  };

  const submitNewTag = () => {
    if (newTagName.trim()) {
      onAddTag(newTagName.trim());
    }
    setNewTagName("");
    setIsAddingTag(false);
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

      <div className="flex flex-col min-h-0 gap-1">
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
            {isAdding ? (
              <X className="size-3.5" />
            ) : (
              <Plus className="size-3.5" />
            )}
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
              active={
                activeView.type === "list" && activeView.listId === list._id
              }
              icon={ListTodo}
              label={list.name}
              onClick={() =>
                onSelectView({
                  type: "list",
                  listId: list._id,
                  name: list.name,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* MỚI: mục Nhãn - tạo nhãn và lọc task theo nhãn */}
      <div className="flex flex-col flex-1 min-h-0 gap-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold tracking-wide uppercase text-sidebar-foreground/50">
            Nhãn
          </span>
          <button
            type="button"
            onClick={() => setIsAddingTag((prev) => !prev)}
            className="text-sidebar-foreground/50 hover:text-sidebar-foreground"
            aria-label="Thêm nhãn mới"
          >
            {isAddingTag ? (
              <X className="size-3.5" />
            ) : (
              <Plus className="size-3.5" />
            )}
          </button>
        </div>

        {isAddingTag && (
          <input
            autoFocus
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitNewTag()}
            onBlur={submitNewTag}
            placeholder="Tên nhãn..."
            className="mx-1 mb-1 h-8 rounded-md border border-sidebar-border bg-transparent px-2 text-sm text-sidebar-foreground outline-none focus-visible:border-primary"
          />
        )}

        <div className="flex flex-col gap-1 overflow-y-auto">
          {tags.map((tag) => (
            <NavButton
              key={tag._id}
              active={activeView.type === "tag" && activeView.tagId === tag._id}
              icon={TagIcon}
              dotColor={tag.color}
              label={tag.name}
              onClick={() =>
                onSelectView({ type: "tag", tagId: tag._id, name: tag.name })
              }
            />
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
