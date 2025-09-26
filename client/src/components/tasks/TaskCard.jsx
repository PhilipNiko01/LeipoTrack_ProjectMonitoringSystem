import clsx from "clsx";
import React, { useState } from "react";
import { IoMdAdd } from "react-icons/io";
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import { useSelector } from "react-redux";
import {
  BGS,
  PRIOTITYSTYELS,
  TASK_TYPE,
  formatDate,
} from "../../utils/index.js";
import UserInfo from "../UserInfo.jsx";
import { AddSubTask, TaskAssets, TaskColor, TaskDialog } from "./index";

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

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

const calculateDaysLeft = (task) => {
  const today = new Date();
  const endDate = new Date(task?.endDate);
  const startDate = new Date(task?.date);

  if (endDate < today) {
    return { days: "0", color: "text-red-500" }; // Past deadline
  }

  const totalDays = Math.max(1, (endDate - startDate) / (1000 * 60 * 60 * 24)); // Total days of the project
  const remainingDays = Math.max(0, (endDate - today) / (1000 * 60 * 60 * 24)); // Days left
  const percentageLeft = (remainingDays / totalDays) * 100;

  let color = "text-green-500"; // Default to green
  if (percentageLeft <= 25) {
    color = "text-red-500"; // Red for less than 25%
  } else if (percentageLeft <= 75) {
    color = "text-orange-500"; // Orange for 25–75%
  }

  return { days: Math.ceil(remainingDays).toString(), color };
};

const TaskCard = ({ task }) => {
  const { user } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);

  const { percentage, color } = calculateCompletionPercentage(task);
  const { days, color: daysColor } = calculateDaysLeft(task);

  return (
    <>
      <div className="w-full h-fit bg-white dark:bg-[#1f1f1f] shadow-md p-4 rounded">
        <div className="w-full flex justify-between">
          <div
            className={clsx(
              "flex flex-1 gap-1 items-center text-sm font-medium",
              PRIOTITYSTYELS[task?.priority]
            )}
          >
            <span className="text-lg">{ICONS[task?.priority]}</span>
            <span className="uppercase">{task?.priority} Priority</span>
          </div>
          <TaskDialog task={task} />
        </div>
  
        <div className="flex items-center gap-2">
          <TaskColor className={TASK_TYPE[task?.stage]} />
          <h4 className="text-base line-clamp-1 text-black dark:text-white">
            {task?.title}
          </h4>
        </div>
  
        {/* Category Below Title */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-gray-600 uppercase">Category:</span>
          <span className="text-black capitalize">{task?.category}</span>
        </div>
  
        {/* Completion Percentage with Progress Bar */}
        <div className="w-full my-4">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className={color}>{percentage}% Completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
            <div
              className="h-2.5 rounded-full"
              style={{
                width: `${percentage}%`,
                backgroundColor: percentage === "100.00" ? "#22c55e" : "#f97316",
              }}
            />
          </div>
        </div>
  
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <span>{formatDate(new Date(task?.date))}</span> to{" "}
          <span>{formatDate(new Date(task?.endDate))}</span>
        </div>
        <div className={`text-sm font-semibold ${daysColor}`}>
          Days left: {days}
        </div>
  
        <div className="w-full border-t border-gray-200 dark:border-gray-700 my-2" />
        <div className="flex items-center justify-between mb-2">
          <TaskAssets
            activities={task?.activities?.length}
            subTasks={task?.subTasks?.length}
            assets={task?.assets?.length}
          />
        </div>
  
        {/* Subtasks */}
        {/* {task?.subTasks?.length > 0 ? (
          <div className="py-4 border-t border-gray-200 dark:border-gray-700">
            <h5 className="text-base line-clamp-1 text-black dark:text-gray-400">
              {task?.subTasks[0].title}
            </h5>
  
            <div className="p-4 space-x-8">
              <span className="text-sm text-gray-600 dark:text-gray-500">
                {formatDate(new Date(task?.subTasks[0]?.date))}
              </span>
              <span className="bg-blue-600/10 px-3 py-1 rounded-full text-blue-700 font-medium">
                {task?.subTasks[0]?.tag}
              </span>
            </div>
          </div>
        ) : (
          <div>
            <div className="py-4 border-t border-gray-200 dark:border-gray-700">
              <span className="text-gray-500">No Task</span>
            </div>
          </div>
        )} */}
  
        <div className="w-full pb-2">
          <button
            disabled={!(user.isAdmin || user.isTeamLead)}
            onClick={() => setOpen(true)}
            className="w-full flex gap-4 items-center text-sm text-gray-500 font-semibold disabled:cursor-not-allowed disabled:text-gray-300"
          >
            <IoMdAdd className="text-lg" />
            <span>ADD TASK</span>
          </button>
        </div>
      </div>
  
      <AddSubTask open={open} setOpen={setOpen} id={task._id} />
    </>
  );
  
};

export default TaskCard;
