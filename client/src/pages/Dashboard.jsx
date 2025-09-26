import { Link } from "react-router-dom";
import clsx from "clsx";
import moment from "moment";
import React, { useEffect } from "react";
import { FaNewspaper } from "react-icons/fa";
import { FaArrowsToDot } from "react-icons/fa6";
import { LuClipboardEdit } from "react-icons/lu";
import {
  MdAdminPanelSettings,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import { TaskColor, TaskAssets } from "../components/tasks";
import { Chart, Loading, UserInfo, PieChartComponent, Button } from "../components";
import { useGetDasboardStatsQuery, useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";
import { BGS, PRIOTITYSTYELS, TASK_TYPE, getInitials, formatDate } from "../utils";
import { useSelector } from "react-redux";

const Card = ({ label, count, bg, icon }) => {
  return (
    <div className='w-full h-21 bg-white p-5 shadow-md rounded-md flex items-center justify-between'>
      <div className='h-full flex flex-1 flex-col justify-between'>
        <p className='text-base text-gray-600'>{label}</p>
        <span className='text-2xl font-semibold'>{count}</span>
        {/* <span className='text-sm text-gray-400'>{"111 last month"}</span> */}
      </div>
      <div
        className={clsx(
          "w-10 h-10 rounded-full flex items-center justify-center text-white",
          bg
        )}
      >
        {icon}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { data, isLoading, error } = useGetDasboardStatsQuery();
  const { user } = useSelector((state) => state.auth);

  

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);

  const totals = data?.tasks || [];
  const { pieData = [], graphData = [] } = data || {};

  

  if (isLoading)
    return (
      <div className='py-10'>
        <Loading />
      </div>
    );

  const stats = [
    {
      _id: "1",
      label: "TOTAL PROJECT",
      total: data?.totalTasks || 0,
      icon: <FaNewspaper />,
      bg: "bg-[#1d4ed8]",
      path: "/tasks",
    },
    {
      _id: "4",
      label: "TODOS",
      total: totals["todo"] || 0,
      icon: <FaArrowsToDot />,
      bg: "bg-[#be185d]",
      path: "/todo/todo",
    },
    {
      _id: "3",
      label: "PROJECT IN PROGRESS ",
      total: totals["in progress"] || 0,
      icon: <LuClipboardEdit />,
      bg: "bg-[#f59e0b]",
      path: "/in-progress/in%20progress",
    },
    {
      _id: "2",
      label: "COMPLETED PROJECT",
      total: totals["completed"] || 0,
      icon: <MdAdminPanelSettings />, 
      bg: "bg-[#0f766e]",
      path: "/completed/completed",
    },
  ];

  return (
    <div className="h-full py-4">
      <>
        {/* Statistics Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {stats.map(({ icon, bg, label, total, path }, index) => (
            <Link
              to={`${path}`}
              key={index}
              className="no-underline transform transition duration-300 hover:scale-105"
            >
              <Card icon={icon} bg={bg} label={label} count={total} />
            </Link>
          ))}
        </div>
  
        {/* Main Content Section */}
        <div className="w-full h-15 bg-white p-5 shadow-md rounded-md flex flex-col lg:flex-row justify-between gap-4">
          {/* Left Section */}
          <div className="flex-1 bg-white my-8 p-4 rounded shadow-sm">
            <div className="w-full flex flex-col gap-4">
              {/* RECENT AUTHORS */}
              {data && <TaskTable tasks={data?.last10Task} />}
  
              {/* Charts Section */}
              <div className="flex flex-wrap gap-4">
                {/* Chart by Status */}
                {data && (user?.isAdmin || user?.isTeamLead) && (
                  <div className="bg-white p-3 rounded shadow-sm flex-1 md:w-[48%]">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-lg text-gray-500 font-bold">Chart by Status</h4>
                    </div>
                    <PieChartComponent
                      outerData={[{ name: "Total Projects", value: pieData[0]?.value || 0 }]}
                      innerData={pieData.slice(1)}
                    />
                  </div>
                )}
  
                {/* Chart by Priority */}
                {data && (user?.isAdmin || user?.isTeamLead) && (
                  <div className="bg-white p-3 rounded shadow-sm flex-1 md:w-[48%]">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-lg text-gray-500 font-bold">Chart by Priority</h4>
                    </div>
                    <Chart data={graphData} />
                  </div>
                )}
              </div>
            </div>
          </div>
  
          {/* Right Section with UserTable */}
          {data && user?.isAdmin && (
            <div className="flex flex-col w-full lg:w-1/3 gap-4">
              {/* RECENT USERS */}
              <div className="bg-white p-3 rounded shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-lg text-gray-500 font-bold">Recent Users</h4>
                </div>
                <UserTable users={data?.users} />
              </div>
            </div>
          )}
        </div>
  
        {/* Additional Content Section */}
        <div className="w-full flex flex-col md:flex-row gap-4 2xl:gap-10 py-8">
          {/* Placeholder for any additional content */}
        </div>
      </>
    </div>
  );
  
  
  
};

const UserTable = ({ users }) => {
  const TableHeader = () => (
    <thead className='border-b border-gray-300 dark:border-gray-600'>
      <tr className='text-black dark:text-white  text-left'>
        <th className='py-2'>Full Name</th>
        <th className='py-2'>Status</th>
        <th className='py-2'>Created At</th>
      </tr>
    </thead>
  );

  const TableRow = ({ user }) => (
    <tr className='border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-400/10'>
      <td className='py-1'>
        <div className='flex items-center gap-3'>
          <div className='w-8 h-8 rounded-full text-white flex items-center justify-center text-xs bg-violet-700'>
            <span className='text-center'>{getInitials(user?.name)}</span>
          </div>
          <div>
            <p> {user.name}</p>
            <span className='text-xs text-black'>{user?.role}</span>
          </div>
        </div>
      </td>

      <td>
        <p
          className={clsx(
            "w-fit px-2 py-0.5 rounded-full text-sm",
            user?.isActive ? "bg-blue-200" : "bg-yellow-100"
          )}
        >
          {user?.isActive ? "Active" : "Disabled"}
        </p>
      </td>
      <td className='py-1 text-sm'>{moment(user?.createdAt).fromNow()}</td>
    </tr>
  );

  return (
    <div className='w-full md:full bg-white h-fit px-2 md:px-6 py-4 shadow-md rounded'>
      <table className='w-full mb-5'>
        <TableHeader />
        <tbody>
          {users?.map((user, index) => (
            <TableRow key={index + user?._id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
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

const TaskTable = ({ tasks }) => {
  const { user } = useSelector((state) => state.auth);

  const ICONS = {
    high: <MdKeyboardDoubleArrowUp />,
    medium: <MdKeyboardArrowUp />,
    low: <MdKeyboardArrowDown />,
  };

  const handleTaskClick = (taskId) => {
    navigate(`/task/${taskId}`); // Navigate to the task details page
  };

  const TableHeader = () => (
    <thead className="w-full border-b border-gray-300 dark:border-gray-600">
      <tr className="w-full text-black dark:text-white text-left">
        <th className="py-2">Project Title</th>
        <th className="py-2">Priority</th>
        <th className="py-2">Started</th>
        <th className="py-2">Completion</th>
      </tr>
    </thead>
  );

  const TableRow = ({ task }) => {
    const { percentage, color } = calculateCompletionPercentage(task);

    return (
      <tr className="border-b border-gray-200 text-gray-600 hover:bg-gray-300/10">
        <td className="py-2">
          <div className="flex items-center gap-2">
            <TaskColor className={TASK_TYPE[task.stage]} />
            <p
              className="w-full line-clamp-2 text-base text-black cursor-pointer"
              onClick={() => handleTaskClick(task._id)}
            >
              {task?.title}
            </p>
          </div>
        </td>
        <td className="py-2">
          <div className="flex gap-1 items-center">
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
          <span className={clsx("text-sm font-medium", color)}>
            {percentage}%
          </span>
        </td>
      </tr>
    );
  };

  return (
    <div className="w-full bg-white h-fit px-2 md:px-6 py-4 shadow-md rounded">
      <table className="w-full mb-5">
        <TableHeader />
        <tbody>
          {tasks?.map((task, index) => (
            <TableRow key={task?._id || index} task={task} />
          ))}
        </tbody>
      </table>
    </div>
  );
};



export default Dashboard;
