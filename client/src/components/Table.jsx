import clsx from "clsx";
import { useState } from "react";
import { MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp } from "react-icons/md";
import { toast } from "sonner";
import { useTrashTastMutation } from "../redux/slices/api/taskApiSlice.js";
import { BGS, PRIOTITYSTYELS, TASK_TYPE, formatDate } from "../utils/index.js";
import { ConfirmatioDialog, UserInfo, Button } from "./index";
import { AddTask, TaskAssets, TaskColor } from "./tasks";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const Table = ({ tasks }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selected, setSelected] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [deleteTask] = useTrashTastMutation();
  const navigate = useNavigate(); // Initialize useNavigate
  

  const deleteClicks = (id) => {
    setSelected(id);
    setOpenDialog(true);
  };

  const editClickHandler = (el) => {
    setSelected(el);
    setOpenEdit(true);
  };

  const deleteHandler = async () => {
    try {
      const res = await deleteTask({ id: selected, isTrashed: "trash" }).unwrap();
      toast.success(res?.message);

      setTimeout(() => {
        setOpenDialog(false);
        window.location.reload();
      }, 500);
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error);
    }
  };

  const handleTaskClick = (taskId) => {
    navigate(`/task/${taskId}`); // Navigate to the task details page
  };

  // Calculate completion percentage
  const calculateCompletionPercentage = (task) => {
    if (!task || !task.subTasks) return { percentage: "0.00", color: "text-red-500" }; // Default to 0%
  
    let totalWeight = 0; // To store the total weight
    let weightedCompleted = 0; // To store the weighted completed subtasks
  
    task.subTasks.forEach((sub) => {
      // Weight the difficulty of the subtask
      let weight = 0;
      if (sub.difficulty === "low") {
        weight = 1; // Low difficulty gets a weight of 1
      } else if (sub.difficulty === "medium") {
        weight = 2; // Medium difficulty gets a weight of 2
      } else if (sub.difficulty === "high") {
        weight = 3; // High difficulty gets a weight of 3
      }
  
      totalWeight += weight; // Add the weight of the current subtask to the total weight
  
      // If the subtask is marked as done, add its weight to the weighted completed
      if (sub.status === "done") {
        weightedCompleted += weight;
      }
    });
  
    const percentage = totalWeight ? ((weightedCompleted / totalWeight) * 100).toFixed(2) : 0;
  
    // Determine the color based on the percentage
    let color;
    if (percentage === "0.00") {
      color = "text-red-500"; // Red for 0.00%
    } else if (percentage < 100) {
      color = "text-orange-500"; // Orange for in between
    } else {
      color = "text-green-500"; // Green for 100.00%
    }
  
    return { percentage: percentage.toString(), color }; // Ensure percentage is a string
  };

  
  const TableHeader = () => (
    <thead className="w-full border-b border-gray-300 dark:border-gray-600">
      <tr className="w-full text-black dark:text-white text-left">
        <th className="py-2">Project Title</th>
        <th className="py-2">Priority</th>
        <th className="py-2 line-clamp-1">Started</th>
        <th className="py-2">Assets</th>
        <th className="py-2">Completion</th>
      </tr>
    </thead>
  );

  const TableRow = ({ task }) => (
    <tr className="border-b border-gray-200 text-gray-600 hover:bg-gray-300/10">
      <td className="py-2">
        <div className="flex items-center gap-2">
          <TaskColor className={TASK_TYPE[task.stage]} />
          <p
            className="w-full line-clamp-2 text-base text-black cursor-pointer"
            onClick={() => handleTaskClick(task._id)} // Add onClick to navigate to task details
          >
            {task?.title}
          </p>
        </div>
      </td>

      <td className="py-2">
        <div className={"flex gap-1 items-center"}>
          <span className={clsx("text-lg", PRIOTITYSTYELS[task?.priority])}>
            {ICONS[task?.priority]}
          </span>
          <span className="capitalize line-clamp-1">
            {task?.priority} Priority
          </span>
        </div>
      </td>

      <td className="py-2">
        <span className="text-sm text-gray-600">
          {formatDate(new Date(task?.date))}
        </span>
      </td>

      <td className="py-2">
        <TaskAssets
          activities={task?.activities?.length}
          subTasks={task?.subTasks?.length}
          assets={task?.assets?.length}
        />
      </td>

      {/* Completion Percentage Column */}
      <td className="py-2">
  {(() => {
    const { percentage, color } = calculateCompletionPercentage(task);
    return (
      <span className={clsx("text-sm font-medium", color)}>
        {percentage}%
      </span>
    );
  })()}
</td>

      <td className="py-2 flex gap-2 md:gap-4 justify-end">
        <Button
          className="text-blue-600 hover:text-blue-500 sm:px-0 text-sm md:text-base"
          label="Edit"
          type="button"
          onClick={() => editClickHandler(task)}
        />
        <Button
          className="text-red-700 hover:text-red-500 sm:px-0 text-sm md:text-base"
          label="Delete"
          type="button"
          onClick={() => deleteClicks(task._id)}
        />
      </td>
    </tr>
  );

  return (
    <>
      <div className="bg-white px-2 md:px-4 pt-4 pb-9 shadow-md rounded">
        <div className="overflow-x-auto">
          <table className="w-full">
            <TableHeader />
            <tbody>
              {tasks.map((task, index) => (
                <TableRow key={index} task={task} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmatioDialog
        open={openDialog}
        setOpen={setOpenDialog}
        onClick={deleteHandler}
      />

      <AddTask
        open={openEdit}
        setOpen={setOpenEdit}
        task={selected}
        key={new Date().getTime()}
      />
    </>
  );
};

export default Table;
