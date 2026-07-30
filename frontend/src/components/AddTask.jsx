import { Input } from "@base-ui/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Command, CommandGroup, CommandItem, CommandList } from "./ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { priorityOptions } from "@/lib/data";
import { cn } from "@/lib/utils";

const AddTask = ({ handleNewTaskAdded, activeListId }) => {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [priorityOpen, setPriorityOpen] = useState(false);

  const addTask = async () => {
    if (newTaskTitle.trim()) {
      try {
        await api.post("/tasks", {
          title: newTaskTitle,
          priority,
          dueDate: dueDate || null,
          listId: activeListId || null,
        });
        toast.success(`Nhiệm vụ ${newTaskTitle} đã được thêm thành công`);
        handleNewTaskAdded(); // Gọi hàm handleNewTaskAdded để thông báo cho HomePage
      } catch (error) {
        console.error("Lỗi xảy ra khi thêm nhiệm vụ", error);
        toast.error("Lỗi xảy ra khi thêm nhiệm vụ mới");
      }
      setNewTaskTitle("");
      setPriority("medium");
      setDueDate("");
    } else {
      toast.error("Bạn cần nhập nội dung cho nhiệm vụ");
    }
  };
  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      addTask();
    }
  };
  return (
    <Card className="p-3 border-0 bg-gradient-card shadow-custom-lg">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="text"
          placeholder="Cần phải làm gì?"
          className="h-9 text-sm bg-slate-50 dark:bg-white/5 sm:flex-1 border-border/50 focus:border-primary/50 focus:ring-primary/20"
          value={newTaskTitle}
          onChange={(event) => setNewTaskTitle(event.target.value)}
          onKeyDown={handleKeyPress}
        />

        <Button
          variant="gradient"
          size="sm"
          className="px-4"
          onClick={addTask}
          disabled={!newTaskTitle.trim()}
        >
          <Plus className="size-4" />
          Thêm
        </Button>
      </div>

      {/* Tuỳ chọn nâng cao: mức ưu tiên + hạn chót */}
      <div className="flex flex-col gap-2 mt-2 sm:flex-row">
        <Popover open={priorityOpen} onOpenChange={setPriorityOpen}>
          <PopoverTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              role="combobox"
              aria-expanded={priorityOpen}
              className="w-[160px] justify-between font-normal"
            >
              Ưu tiên:{" "}
              {priorityOptions.find((p) => p.value === priority)?.label}
              <ChevronsUpDown className="opacity-50 size-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0">
            <Command>
              <CommandList>
                <CommandGroup>
                  {priorityOptions.map((p) => (
                    <CommandItem
                      key={p.value}
                      value={p.value}
                      onSelect={(currentValue) => {
                        setPriority(currentValue);
                        setPriorityOpen(false);
                      }}
                    >
                      {p.label}
                      <Check
                        className={cn(
                          "ml-auto",
                          priority === p.value ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className={cn(
            "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground",
            "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 outline-none",
            "dark:[color-scheme:dark]",
          )}
        />
      </div>
    </Card>
  );
};

export default AddTask;
