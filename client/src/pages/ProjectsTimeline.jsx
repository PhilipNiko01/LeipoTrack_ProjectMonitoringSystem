// import React, { useMemo, useState } from "react";
// import { Gantt, ViewMode } from "gantt-task-react";
// import "gantt-task-react/dist/index.css";
// import { useGetAllTaskTimelineQuery } from "../redux/slices/api/taskApiSlice";
// import { Loading } from "../components";

// const ProjectsTimeline = () => {
//   const { data, isLoading } = useGetAllTaskTimelineQuery();

//   const task = data?.task;

//   const [displayOptions, setDisplayOptions] = useState({
//     viewMode: ViewMode.Month,
//   });

//   const handleViewModeChange = (e) => {
//     setDisplayOptions({
//       ...displayOptions,
//       viewMode: e.target.value,
//     });
//   };

//   // Prepare Gantt chart tasks
//   const ganttTasks = useMemo(() => {
//     return (
//       task?.map(task => ({
//         start: new Date(task.date),
//         end: new Date(task.endDate),
//         name: task.title,
//         id: `Projects-${task._id}`,
//         type: "task",
//         progress: task.stage,
//         isDisabled: task.isTrashed
//       })) || []
//     );
//   }, [task]);

//   return isLoading ? (
//     <div className='py-10'>
//       <Loading />
//     </div>
//   ) : (

//   )

// export default ProjectsTimeline;
