import clsx from "clsx";
import React from "react";
import { FaRegCalendarAlt, FaTasks, FaTrashAlt, FaUsers, FaChartBar } from "react-icons/fa";
import {
  MdDashboard,
  MdOutlineAddTask,
  MdOutlinePendingActions,
  MdSettings,
  MdTaskAlt,
  MdStorage,
  MdArchive,
} from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { setOpenSidebar } from "../redux/slices/authSlice";
import leipoLogo from '/src/assets/leipotrack_logo.png';
// import { FcTimeline } from "react-icons/fc";

const linkData = [
  {
    label: "Dashboard",
    link: "dashboard",
    icon: <MdDashboard />,
  },
  {
    label: "Projects",
    link: "tasks",
    icon: <FaTasks />,
  },
  {
    label: "Reports",
    link: "reports",
    icon: <FaChartBar />,
  },
  // {
  //   label: "Projects Timeline",
  //   link: "timeline",
  //   icon: <FcTimeline />,
  // },
  {
    label: "Calendar",
    link: "calendar",
    icon: <FaRegCalendarAlt />,
  },
  {
    label: "To Do",
    link: "todo/todo",
    icon: <MdOutlinePendingActions />,
  },
  {
    label: "In Progress",
    link: "in-progress/in progress",
    icon: <MdOutlinePendingActions />,
  },
  {
    label: "Completed",
    link: "completed/completed",
    icon: <MdTaskAlt />,
  },
  {
    label: "Users",
    link: "team",
    icon: <FaUsers />,
  },
  {
    label: "Storage",
    link: "storage",
    icon: <MdStorage />,
  },
  {
    label: "Archive",
    link: "trashed",
    icon: <MdArchive />,
  },
  
];

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const location = useLocation();
  const path = location.pathname.split("/")[1];

  const sidebarLinks = linkData.filter((link) => {
    if (["Reports", "Teams", "Storage", "Trash", "Archive"].includes(link.label)) {
      return user?.isAdmin || user?.isTeamLead; // Allow only Admins and Team Leads for these links
    }
    if (link.label === "Users") {
      return user?.isAdmin; // Allow only Admins for Users link
    }
    return true; // Allow all other links
  });

  const closeSidebar = () => {
    dispatch(setOpenSidebar(false));
  };

  const NavLink = ({ el }) => {
    return (
      <Link
        onClick={closeSidebar}
        to={el.link}
        className={clsx(
          "w-fult lg:w-3/4 flex gap-2 px-3 py-2 rounded-full items-center text-gray-800 dark:text-gray-400 text-base hover:bg-[#2564ed2d]",
          path === el.link.split("/")[0] ? "bg-blue-700 text-white" : ""
        )}
      >
        {el.icon}
        <span className='hover:text-[#2564ed]'>{el.label}</span>
      </Link>
    );
  };

  return (
    <div className='w-full h-full flex flex-col gap-6 p-5'>
      <h1 className='flex gap-1 items-center'>
      <p className='rounded-full'>
          {/* <MdOutlineAddTask className='text-white text-2xl font-black' /> */}
          <img src={leipoLogo} alt="Leipo Logo" className="w-full max-w-[40px] h-auto object-contain" />
        </p>
        <span className='text-2xl font-bold text-black dark:text-white'>
          LEiPoTrack
        </span>
      </h1>

      <div className='flex-1 flex flex-col gap-y-5 py-8'>
        {sidebarLinks.map((link) => (
          <NavLink el={link} key={link.label} />
        ))}
      </div>

      <div className=''>
        <button className='w-full flex gap-2 p-2 items-center text-lg text-gray-800 dark:text-white'>
          <MdSettings />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
