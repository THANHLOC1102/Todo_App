// import TaskCard from "./TaskCard";
// import TaskEmptyState from "./TaskEmptyState";
// import api from "@/lib/axios";
// import {
//   DndContext,
//   closestCenter,
//   PointerSensor,
//   useSensor,
//   useSensors,
// } from "@dnd-kit/core";
// import {
//   SortableContext,
//   verticalListSortingStrategy,
//   arrayMove,
// } from "@dnd-kit/sortable";

// const TaskList = ({ filteredTasks, filter, handleTaskChanged }) => {
//   const sensors = useSensors(
//     useSensor(PointerSensor, {
//       activationConstraint: { distance: 5 }, // tránh kích hoạt drag khi chỉ click
//     }),
//   );

//   if (!filteredTasks || filteredTasks.length === 0) {
//     return <TaskEmptyState filter={filter} />;
//   }

//   // Kéo-thả chỉ sắp xếp lại thứ tự trong danh sách đang hiển thị (trang hiện tại + bộ lọc hiện tại)
//   const handleDragEnd = async (event) => {
//     const { active, over } = event;
//     if (!over || active.id === over.id) return;

//     const oldIndex = filteredTasks.findIndex((t) => t._id === active.id);
//     const newIndex = filteredTasks.findIndex((t) => t._id === over.id);
//     const reordered = arrayMove(filteredTasks, oldIndex, newIndex);

//     const orderedTasks = reordered.map((task, index) => ({
//       id: task._id,
//       // Giữ cùng thang đo timestamp với order lúc tạo task (Date.now()),
//       // item đầu danh sách được order lớn nhất -> ưu tiên đứng trước trong cùng 1 tier (hạn chót/priority)
//       order: Date.now() - index * 1000,
//     }));

//     try {
//       await api.put("/tasks/reorder", { orderedTasks });
//       handleTaskChanged(); // fetch lại để đồng bộ thứ tự thật từ server
//     } catch (error) {
//       console.error("Lỗi xảy ra khi sắp xếp lại nhiệm vụ", error);
//     }
//   };

//   return (
//     <DndContext
//       sensors={sensors}
//       collisionDetection={closestCenter}
//       onDragEnd={handleDragEnd}
//     >
//       <SortableContext
//         items={filteredTasks.map((t) => t._id)}
//         strategy={verticalListSortingStrategy}
//       >
//         <div className="space-y-2">
//           {filteredTasks.map((task, index) => (
//             <TaskCard
//               key={task._id ?? index}
//               task={task}
//               index={index}
//               handleTaskChanged={handleTaskChanged}
//             />
//           ))}
//         </div>
//       </SortableContext>
//     </DndContext>
//   );
// };

// export default TaskList;
import TaskCard from "./TaskCard";
import TaskEmptyState from "./TaskEmptyState";

const TaskList = ({ filteredTasks, filter, handleTaskChanged }) => {
  if (!filteredTasks || filteredTasks.length === 0) {
    return <TaskEmptyState filter={filter} />;
  }

  return (
    <div className="space-y-2">
      {filteredTasks.map((task, index) => (
        <TaskCard
          key={task._id ?? index}
          task={task}
          index={index}
          handleTaskChanged={handleTaskChanged}
        />
      ))}
    </div>
  );
};

export default TaskList;
