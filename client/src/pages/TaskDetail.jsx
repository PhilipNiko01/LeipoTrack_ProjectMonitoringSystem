import clsx from "clsx";
import moment from "moment";
import React, { useMemo, useState, useEffect } from "react";
import { Gantt, ViewMode } from "gantt-task-react";
import "gantt-task-react/dist/index.css";
import { storage } from "../utils/firebase";
import { ref, listAll, getDownloadURL, deleteObject, uploadBytesResumable } from "firebase/storage";
import { FaBug, FaTasks, FaThumbsUp, FaUser } from "react-icons/fa";
import { LuGanttChartSquare } from "react-icons/lu";
import { GrInProgress } from "react-icons/gr";
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
  MdOutlineDoneAll,
  MdOutlineEdit,
  MdOutlineMessage,
  MdStorage,
  MdTaskAlt,
} from "react-icons/md";
import { RxActivityLog } from "react-icons/rx";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button, Loading, Tabs, UserInfo } from "../components";
import { TaskColor } from "../components/tasks";
import {
  useChangeSubtaskStatusMutation,
  useDeleteSubTaskMutation,
  useGetSingleTaskQuery,
  usePostTaskActivityMutation,
} from "../redux/slices/api/taskApiSlice";
import { BGS, PRIOTITYSTYELS, TASK_TYPE, getInitials } from "../utils";


const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const bgColor = {
  high: "bg-red-200",
  medium: "bg-yellow-200",
  low: "bg-blue-200",
};

const TABS = [
  { title: "Task Detail", icon: <FaTasks /> },
  { title: "Activities/Timeline", icon: <LuGanttChartSquare /> },
  { title: "Gantt Chart", icon: <RxActivityLog /> },
  { title: "Files", icon: <MdStorage /> },
];

const TASKTYPEICON = {
  commented: (
    <div className='w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white'>
      <MdOutlineMessage />,
    </div>
  ),
  started: (
    <div className='w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white'>
      <FaThumbsUp size={20} />
    </div>
  ),
  assigned: (
    <div className='w-6 h-6 flex items-center justify-center rounded-full bg-gray-500 text-white'>
      <FaUser size={14} />
    </div>
  ),
  bug: (
    <div className='text-red-600'>
      <FaBug size={24} />
    </div>
  ),
  completed: (
    <div className='w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white'>
      <MdOutlineDoneAll size={24} />
    </div>
  ),
  "in progress": (
    <div className='w-8 h-8 flex items-center justify-center rounded-full bg-violet-600 text-white'>
      <GrInProgress size={16} />
    </div>
  ),
};

const act_types = [
  "Started",
  "Completed",
  "In Progress",
  "Commented",
  "Bug",
  "Assigned",
];

const Activities = ({ activity, id, refetch }) => {
  const [selected, setSelected] = useState("Started");
  const [text, setText] = useState("");

  const [postActivity, { isLoading }] = usePostTaskActivityMutation();

  const handleSubmit = async () => {
    try {
      const data = {
        type: selected?.toLowerCase(),
        activity: text,
      };
      const res = await postActivity({
        data,
        id,
      }).unwrap();
      setText("");
      toast.success(res?.message);
      refetch();
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error);
    }
  };

  const Card = ({ item }) => {
    return (
      <div className={`flex space-x-4`}>
        <div className='flex flex-col items-center flex-shrink-0'>
          <div className='w-10 h-10 flex items-center justify-center'>
            {TASKTYPEICON[item?.type]}
          </div>
          <div className='h-full flex items-center'>
            <div className='w-0.5 bg-gray-300 h-full'></div>
          </div>
        </div>

        <div className='flex flex-col gap-y-1 mb-8'>
          <p className='font-semibold'>{item?.by?.name}</p>
          <div className='text-gray-500 space-x-2'>
            <span className='capitalize'>{item?.type}</span>
            <span className='text-sm'>{moment(item?.date).fromNow()}</span>
          </div>
          <div className='text-gray-700'>{item?.activity}</div>
        </div>
      </div>
    );
  };

  return (
    <div className='w-full flex gap-10 2xl:gap-20 min-h-screen px-10 py-8 bg-white shadow rounded-md justify-between overflow-y-auto'>
      <div className='w-full md:w-1/2'>
        <h4 className='text-gray-600 font-semibold text-lg mb-5'>Activities</h4>
        <div className='w-full space-y-0'>
          {activity?.map((item, index) => (
            <Card
              key={item.id}
              item={item}
              isConnected={index < activity?.length - 1}
            />
          ))}
        </div>
      </div>

      <div className='w-full md:w-1/3'>
        <h4 className='text-gray-600 font-semibold text-lg mb-5'>
          Add Activity
        </h4>
        <div className='w-full flex flex-wrap gap-5'>
          {act_types.map((item, index) => (
            <div key={item} className='flex gap-2 items-center'>
              <input
                type='checkbox'
                className='w-4 h-4'
                checked={selected === item ? true : false}
                onChange={(e) => setSelected(item)}
              />
              <p>{item}</p>
            </div>
          ))}
          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='Type ......'
            className='bg-white w-full mt-10 border border-gray-300 outline-none p-4 rounded-md focus:ring-2 ring-blue-500'
          ></textarea>
          {isLoading ? (
            <Loading />
          ) : (
            <Button
              type='button'
              label='Submit'
              onClick={handleSubmit}
              className='bg-blue-600 text-white rounded'
            />
          )}
        </div>
      </div>
    </div>
  );
};

const TaskDetail = () => {
  const { id } = useParams();
  const { data, isLoading, refetch } = useGetSingleTaskQuery(id);
  const [changeSubtaskStatus] = useChangeSubtaskStatusMutation();

  const [selected, setSelected] = useState(0);

  const [fileUrls, setFileUrls] = useState([]);
  const [showModal, setShowModal] = useState(false); // State to control modal visibility
  const [currentImage, setCurrentImage] = useState(null); // State to store current image URL for viewing


  const task = data?.task;

  useEffect(() => {
    if (task?.title) {
      // Define the folder path in Firebase Storage based on task title
      const storageRef = ref(storage, `uploads/${task.title}/`);

      // Fetch all file URLs in this path
      listAll(storageRef)
        .then((res) => {
          const urlPromises = res.items.map((itemRef) => getDownloadURL(itemRef));
          return Promise.all(urlPromises);
        })
        .then((urls) => setFileUrls(urls)) // Store fetched URLs in state
        .catch((error) => console.error("Failed to list files:", error));
    }
  }, [task?.title]);

  const handleAddFile = async (file) => {
    const storageRef = ref(storage, `uploads/${task.title}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        // Optional: Track upload progress if needed
      }, 
      (error) => {
        console.error("Upload failed:", error);
      }, 
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setFileUrls((prev) => [...prev, downloadURL]); // Add the new file URL to state
        toast.success('File uploaded successfully!');
      }
    );
  };

  // const handleDeleteFile = async (fileUrl) => {
  //   const fileRef = ref(storage, fileUrl);
  //   deleteObject(fileRef)
  //     .then(() => {
  //       setFileUrls((prev) => prev.filter((url) => url !== fileUrl));
  //       toast.success('File deleted successfully!');
  //     })
  //     .catch((error) => {
  //       console.error("Failed to delete file:", error);
  //     });
  // };

  const handleDownloadFile = (fileUrl) => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = true;
    link.click();
  };

  // Function to open the image in a modal
  const handleViewImage = (fileUrl) => {
    // Regular expression to check if the file is an image
    const isImage = /\.(jpg|jpeg|png|gif|jfif)$/i.test(fileUrl);
  
    if (isImage) {
      setCurrentImage(fileUrl); // Set the current image URL
      setShowModal(true); // Show modal
    } else {
      alert('Selected file is not an image.'); // Notify user that the selected file cannot be displayed as an image
    }
  };
  // Close modal
  const closeModal = () => setShowModal(false);

  const [displayOptions, setDisplayOptions] = useState({
    viewMode: ViewMode.Month,
  });

  const handleViewModeChange = (e) => {
    setDisplayOptions({
      ...displayOptions,
      viewMode: e.target.value,
    });
  };
  
  // Prepare Gantt chart tasks
  const ganttTasks = useMemo(() => {
    return (
      task?.subTasks?.map(subTask => ({
        start: new Date(subTask.date),
        end: new Date(subTask.endDate),
        name: subTask.title,
        id: `Subtask-${subTask._id}`,
        type: "task",
        progress: subTask.status,
        difficulty: subTask.difficulty,
      })) || []
    );
  }, [task?.subTasks]);

  const calculateCompletionPercentage = () => {
    if (!task || !task.subTasks) return { percentage: "0.00", color: 'text-red-500' }; // Default to 0%
  
    let totalWeight = 0;  // To store the total weight
    let weightedCompleted = 0;  // To store the weighted completed subtasks
  
    task.subTasks.forEach(sub => {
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
      color = 'text-red-500'; // Red for 0.00%
    } else if (percentage < 100) {
      color = 'text-orange-500'; // Orange for in between
    } else {
      color = 'text-green-500'; // Green for 100.00%
    }
  
    return { percentage: percentage.toString(), color }; // Ensure percentage is a string
  };
    
    
  const handleToggleStatus = async (subtaskId) => {
    const currentSubtask = task.subTasks.find(sub => sub._id === subtaskId);
    const newStatus = currentSubtask.status === "done" ? "in progress" : "done"; // Toggle status

    try {
      const res = await changeSubtaskStatus({ id: subtaskId, status: newStatus }).unwrap();
      toast.success(res.message);
      refetch(); // Refetch the task details to update UI
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    }
  };

  const { percentage, color } = calculateCompletionPercentage(); // Destructure percentage and color
  return isLoading ? (
    <div className='py-10'>
      <Loading />
    </div>
  ) : (
    <div className='w-full flex flex-col gap-3 mb-4 overflow-y-hidden'>
      {/* task detail */}
      <h1 className='text-2xl text-gray-600 font-bold'>{task?.title}</h1>
      <Tabs tabs={TABS} setSelected={setSelected}>
        {selected === 0 ? (
          <>
            <div className='w-full flex flex-col md:flex-row gap-5 2xl:gap-8 bg-white shadow rounded-md px-8 py-8 overflow-y-auto'>
              <div className='w-full md:w-1/2 space-y-8'>
                <div className='flex items-center gap-5'>
                  <div
                    className={clsx(
                      "flex gap-1 items-center text-base font-semibold px-3 py-1 rounded-full",
                      PRIOTITYSTYELS[task?.priority],
                      bgColor[task?.priority]
                    )}
                  >
                    <span className='text-lg'>{ICONS[task?.priority]}</span>
                    <span className='uppercase'>{task?.priority} Priority</span>
                  </div>

                  <div className={clsx("flex items-center gap-2")}>
                    <TaskColor className={TASK_TYPE[task?.stage]} />
                    <span className='text-black uppercase'>{task?.stage}</span>
                  </div>

                </div>
                <div className={clsx("flex items-center gap-2")}>
                    <span className='text-gray-600 uppercase'>Category:</span>
                    <span className='text-black capitalize '>{task?.category}</span>
                  </div>

                <p className='text-gray-500'>
                  Created At: {new Date(task?.date).toDateString()}
                </p>
                <p className='text-gray-500'>
                Deadline Due At: {new Date(task?.endDate).toDateString()}
                </p>

                <div className='flex items-center gap-8 p-4 border-y border-gray-200'>
                  <div className='space-x-2'>
                    <span className='font-semibold'>Assets :</span>
                    <span>{task?.assets?.length}</span>
                  </div>
                  <span className='text-gray-400'>|</span>
                  <div className='space-x-2'>
                    <span className='font-semibold'>Task :</span>
                    <span>{task?.subTasks?.length}</span>
                  </div>
                </div>

                <div className='space-y-4 py-6'>
                  <p className='text-gray-500 font-semibold text-sm'>
                    TASK TEAM
                  </p>
                  <div className='space-y-3'>
                    {task?.team?.map((m, index) => (
                      <div
                        key={index + m?._id}
                        className='flex gap-4 py-2 items-center border-t border-gray-200'
                      >
                        <div
                          className={
                            "w-10 h-10 rounded-full text-white flex items-center justify-center text-sm -mr-1 bg-blue-600"
                          }
                        >
                          <span className='text-center'>
                            {getInitials(m?.name)}
                          </span>
                        </div>
                        <div>
                          <p className='text-lg font-semibold'>{m?.name}</p>
                          <span className='text-gray-500'>{m?.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

               {/* Subtasks Section */}
                  <div className='space-y-4 py-6'>
                    <div className='flex items-center'>
                      <p className='text-gray-500 font-semibold text-lg mr-2'>TASKS</p>
                      <span className={`ml-2 px-2 py-0.5 rounded-full ${color} font-semibold text-lg`}>
                        {percentage}%
                      </span>
                    </div>
                    
                    <div className='space-y-8'>
                      {task?.subTasks?.map((el) => (
                        <div key={el._id} className='flex gap-3 items-start'>
                          <div className='w-10 h-10 flex items-center justify-center rounded-full bg-violet-200'>
                            <MdTaskAlt className='text-violet-600' size={26} />
                          </div>  

                          <div className='flex-1'>
                            {/* Title and Date with Tag */}
                            <div className='flex gap-2 items-center'>
                              <span className='text-sm text-gray-500'>
                                {new Date(el?.date).toDateString()}
                              </span>
                              <span className='px-2 py-0.5 text-center text-sm rounded-full bg-violet-100 text-violet-700 font-semibold'>
                                {el?.tag}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-center text-sm rounded-full font-semibold ${
                                  el?.difficulty === "low"
                                    ? "bg-blue-100 text-blue-700"
                                    : el?.difficulty === "medium"
                                    ? "bg-orange-100 text-orange-700"
                                    : el?.difficulty === "high"
                                    ? "bg-red-600 text-white"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {el?.difficulty}
                              </span>
                              <span className={clsx(
                                "px-2 py-0.5 text-center text-sm rounded-full font-semibold",
                                el.status === "done" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                              )}>
                                {el.status}
                              </span>
                              
                            </div>
                            
                  {/* Display Team Names */}
          <div className='mb-2'>
            <p className='text-sm text-gray-500'>Assigned Task Team:</p>
            <div className='flex mt-4'> {/* Changed flex-row-reverse to flex */}
              {el?.team?.map((userId, index) => (
                <div
                  key={index}
                  className={clsx(
                    "w-7 h-7 rounded-full text-white flex items-center justify-center text-sm -mr-1",
                    BGS[index % BGS?.length]
                  )}
                >
                  {/* Fetch the full user data and pass it to UserInfo */}
                  <UserInfo user={userId} /> {/* This needs to be a user object, not just userId */}
                </div>
              ))}
            </div>
          </div>

                            
                            
                            <div className='mb-2'>
                              {/* Task Title */}
                              <p className=' text-gray-700 pb 2'>
                                {el.title}
                              </p>
                            </div>

                            {/* Button to Mark as Done/Undone */}
                            <div className='mb-2'>
                            <button
                              onClick={() => handleToggleStatus(el._id)}
                              className={clsx(
                                "text-sm outline-none bg-gray-100 text-gray 800 p-1 rounded",
                                el.status === "done" ? "hover:bg-rose-100 hover:text-rose-800"  // Hover styles for "Mark as Undone"
                                : "hover:bg-green-100 hover:text-green-800" // Hover styles for "Mark as Done"
                              )}
                            >
                              {el.status === "done" ? "Mark as Undone" : "Mark as Done"}
                            </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                
                  

                            </div>
            <div className='space-y-5'>
              {/* Project Description Section */}
              <div className='space-y-3 '>
                <p className='text-lg font-semibold'>PROJECT DESCRIPTION</p>
                <p className='text-base text-gray-700'>{task?.description || "No description provided."}</p>
              </div>
              

        {/* Files in Task Details Section */}
 <div className='w-full md:w-1/2 space-y-8'>
  <p className='text-lg font-semibold'>FILES</p>

  <div className='w-full border rounded-md p-4 bg-white shadow-md'>
    <div className='grid grid-cols-1 gap-4'>
      {fileUrls.map((fileUrl, index) => {
        const fileName = decodeURIComponent(fileUrl.split('/').pop().split('?')[0]);
        const isImage = /\.(jpg|jpeg|png|gif|jfif)$/i.test(fileUrl);

        return (
          <div key={index} className='flex flex-col items-center justify-center border p-2 rounded-md bg-gray-50 shadow-sm'>
            {isImage ? (
              <img
                src={fileUrl}
                alt={`Uploaded image ${index + 1}`}
                className='w-full rounded h-28 md:h-36 2xl:h-52 cursor-pointer transition-all duration-700 hover:scale-125 hover:z-50'
                onClick={() => handleViewImage(fileUrl)}
              />
            ) : (
              <a
                href={fileUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='text-center text-sm font-medium truncate w-full'
                title={fileName}
              >
                {fileName}
              </a>
            )}
          </div>
        );
      })}
    </div>
    
    {/* Modal for viewing images */}
    {showModal && (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div className="relative">
          <img src={currentImage} alt="Enlarged view" className="max-w-full max-h-screen rounded-md" />
          <button className="absolute top-2 right-2 text-white text-lg" onClick={closeModal}>✕</button>
        </div>
      </div>
    )}
  </div>
</div>





            </div>

            </div>
          </>
        ) : selected === 1 ? (
          <>
            <Activities activity={task?.activities} refetch={refetch} id={id} />
          </>
          ) : selected === 2 ? (
            // Gantt Chart Tab
            <div className="overflow-hidden rounded-md bg-white shadow dark:bg-dark-secondary dark:text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 py-5 px-4">
              <h1 className="text-lg font-bold dark:text-white">Gantt Chart</h1>
              <div className="relative inline-block w-64">
                <select
                  className="focus:shadow-outline block w-full appearance-none rounded border border-gray-400 bg-white px-4 py-2 pr-8 leading-tight shadow hover:border-gray-500 focus:outline-none dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
                  value={displayOptions.viewMode}
                  onChange={handleViewModeChange}
                >
                  <option value={ViewMode.Day}>Day</option>
                  <option value={ViewMode.Week}>Week</option>
                  <option value={ViewMode.Month}>Month</option>
                </select>
              </div>
            </div>
            <div className="timeline">
        {ganttTasks && ganttTasks.length > 0 ? (
          <Gantt
            tasks={ganttTasks}
            viewMode={displayOptions.viewMode}
            columnWidth={displayOptions.viewMode === ViewMode.Month ? 150 : 100}
            listCellWidth="120px"
            barBackgroundColor={"#aeb8c2"}
            barBackgroundSelectedColor={"#9ba1a6"}
          />
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-300">
            No Tasks Created
          </div>
        )}
      </div>
    </div>
          ) : selected === 3 ? (
            <div className='w-full bg-white shadow rounded-md px-8 py-8'>
      <div className='flex items-center justify-between mb-5'>
    <h2 className='text-gray-600 font-semibold text-lg'>Uploaded Files</h2>
    <input
      type='file'
      onChange={(e) => handleAddFile(e.target.files[0])}
      className='mt-0' // You can adjust margin here if needed
    />
  </div>
  
      <div className='space-y-4'>
        {fileUrls.map((url, index) => {
          // Extract the original file name from the URL
          const originalFileName = decodeURIComponent(url.split('/').pop().split('?')[0]);
  
          return (
            <div key={index} className='flex justify-between items-center'>
              <span>{originalFileName}</span>
              <div className='flex space-x-2'>
                <button onClick={() => window.open(url)} className='text-blue-600'>View</button>
                {/* <button onClick={() => handleDeleteFile(url)} className='text-red-600'>Delete</button> */}
                {/* <button onClick={() => handleViewImage(url)} className='text-green-600'>View</button> */}
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
          ) : selected === 2 ? (
            <Activities activity={task?.activities} refetch={refetch} id={id} />
          ) : null}
  
      </Tabs>
    </div>
  );
};

export default TaskDetail;