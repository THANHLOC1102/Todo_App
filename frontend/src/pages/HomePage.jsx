import AddTask from "@/components/AddTask";
import DateTimeFilter from "@/components/DateTimeFilter";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import Sidebar from "@/components/Sidebar";
import StatsAndFilters from "@/components/StatAndFilters";
import TaskList from "@/components/TaskList";
import TaskListPagination from "@/components/TaskListPagination";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { visibleTaskLimit } from "@/lib/data";
import { TASK_STATUS } from "@shared/constants";
const VIEW_LABEL = {
  home: "Trang chủ",
  starred: "Quan trọng",
};

const HomePage = () => {
  const [taskBuffer, setTaskBuffer] = useState([]);
  const [activeTaskCount, setActiveTaskCount] = useState(0);
  const [completeTaskCount, setCompleteTaskCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [dateQuery, setDateQuery] = useState("today");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Sidebar: đang xem Trang chủ / Quan trọng / 1 Danh sách cụ thể / 1 Nhãn cụ thể
  const [activeView, setActiveView] = useState({ type: "home" });
  const [lists, setLists] = useState([]);
  const [tags, setTags] = useState([]); // MỚI: toàn bộ nhãn của user hiện tại

  useEffect(() => {
    fetchLists();
    fetchTags();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [dateQuery, search, activeView]);

  useEffect(() => {
    setPage(1);
  }, [filter, dateQuery, search, activeView]);

  // logic
  const fetchLists = async () => {
    try {
      const res = await api.get("/lists");
      setLists(res.data);
    } catch (error) {
      console.error("Lỗi xảy ra khi truy xuất danh sách:", error);
      toast.error("Lỗi xảy ra khi truy xuất danh sách.");
    }
  };

  // MỚI: lấy toàn bộ nhãn của user hiện tại
  const fetchTags = async () => {
    try {
      const res = await api.get("/tags");
      setTags(res.data);
    } catch (error) {
      console.error("Lỗi xảy ra khi truy xuất nhãn:", error);
      toast.error("Lỗi xảy ra khi truy xuất nhãn.");
    }
  };

  const fetchTasks = async () => {
    try {
      const params = { filter: dateQuery, search };
      if (activeView.type === "starred") params.starred = "true";
      if (activeView.type === "list") params.listId = activeView.listId;
      if (activeView.type === "tag") params.tagId = activeView.tagId;

      const res = await api.get("/tasks", { params });
      setTaskBuffer(res.data.tasks);
      setActiveTaskCount(res.data.activeCount);
      setCompleteTaskCount(res.data.completeCount);
    } catch (error) {
      console.error("Lỗi xảy ra khi truy xuất tasks:", error);
      toast.error("Lỗi xảy ra khi truy xuất tasks.");
    }
  };

  // useCallback để tránh SearchBar bị re-run effect debounce mỗi lần HomePage render lại
  const handleSearchChange = useCallback((value) => {
    setSearch(value);
  }, []);

  const handleTaskChanged = () => {
    fetchTasks();
  };

  const handleAddList = async (name) => {
    try {
      const res = await api.post("/lists", { name });
      setLists((prev) => [...prev, res.data]);
      setActiveView({
        type: "list",
        listId: res.data._id,
        name: res.data.name,
      });
      toast.success(`Đã tạo danh sách "${res.data.name}"`);
    } catch (error) {
      console.error("Lỗi xảy ra khi tạo danh sách mới:", error);
      toast.error("Lỗi xảy ra khi tạo danh sách mới.");
    }
  };

  // MỚI: tạo nhãn mới
  const handleAddTag = async (name) => {
    try {
      const res = await api.post("/tags", { name });
      setTags((prev) => [...prev, res.data]);
      toast.success(`Đã tạo nhãn "${res.data.name}"`);
    } catch (error) {
      console.error("Lỗi xảy ra khi tạo nhãn mới:", error);
      toast.error("Lỗi xảy ra khi tạo nhãn mới.");
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // biến
  const filteredTasks = taskBuffer.filter((task) => {
    switch (filter) {
      case "active":
        return task.status === TASK_STATUS.ACTIVE;
      case "completed":
        return task.status === TASK_STATUS.COMPLETE;
      default:
        return true;
    }
  });

  const visibleTasks = filteredTasks.slice(
    (page - 1) * visibleTaskLimit,
    page * visibleTaskLimit,
  );

  if (visibleTasks.length === 0) {
    handlePrev();
  }

  const totalPages = Math.ceil(filteredTasks.length / visibleTaskLimit);

  const activeViewLabel =
    activeView.type === "list" || activeView.type === "tag"
      ? activeView.name
      : VIEW_LABEL[activeView.type];

  return (
    <div className="flex w-full h-screen overflow-hidden bg-background transition-colors duration-300">
      {/* Sidebar lọc: Trang chủ / Quan trọng / Danh sách / Nhãn */}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        lists={lists}
        onAddList={handleAddList}
        tags={tags}
        onAddTag={handleAddTag}
      />

      <div className="relative flex-1 h-full overflow-hidden">
        {/* Nền trang trí - bản cho light mode */}
        <div
          className="absolute inset-0 z-0 dark:hidden"
          style={{
            backgroundImage: `
          radial-gradient(circle at 30% 70%, rgba(173, 216, 230, 0.35), transparent 60%),
          radial-gradient(circle at 70% 30%, rgba(255, 182, 193, 0.4), transparent 60%)`,
          }}
        />
        {/* Nền trang trí - bản cho dark mode */}
        <div
          className="absolute inset-0 z-0 hidden dark:block"
          style={{
            backgroundImage: `
          radial-gradient(circle at 30% 70%, rgba(99, 102, 241, 0.25), transparent 60%),
          radial-gradient(circle at 70% 30%, rgba(217, 70, 239, 0.18), transparent 60%)`,
          }}
        />

        {/* Your Content/Components - chiếm trọn chiều cao màn hình, không cuộn */}
        <div className="relative z-10 flex flex-col w-full h-full max-w-2xl gap-3 px-6 py-4 mx-auto">
          {/* Đầu Trang */}
          <Header />

          <p className="-mt-1 text-xs text-center text-muted-foreground">
            Đang xem:{" "}
            <span className="font-medium text-foreground">
              {activeViewLabel}
            </span>
          </p>

          {/* Tạo Nhiệm Vụ */}
          <AddTask
            handleNewTaskAdded={handleTaskChanged}
            activeListId={activeView.type === "list" ? activeView.listId : null}
          />

          {/* Tìm kiếm */}
          <SearchBar onSearchChange={handleSearchChange} />

          {/* Thống Kê và Bộ lọc */}
          <StatsAndFilters
            filter={filter}
            setFilter={setFilter}
            activeTasksCount={activeTaskCount}
            completedTasksCount={completeTaskCount}
          />

          {/* Danh Sách Nhiệm Vụ - chiếm hết phần còn lại, không scroll vì đã giới hạn 4 task/trang */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 -mr-1">
            <TaskList
              filteredTasks={visibleTasks}
              filter={filter}
              handleTaskChanged={handleTaskChanged}
              allTags={tags}
            />
          </div>

          {/* Phân Trang và Lọc Theo Date */}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <TaskListPagination
              handleNext={handleNext}
              handlePrev={handlePrev}
              handlePageChange={handlePageChange}
              page={page}
              totalPages={totalPages}
            />
            <DateTimeFilter dateQuery={dateQuery} setDateQuery={setDateQuery} />
          </div>

          {/* Chân Trang */}
          <Footer
            activeTasksCount={activeTaskCount}
            completedTasksCount={completeTaskCount}
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
