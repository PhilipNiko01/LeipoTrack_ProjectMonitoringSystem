import { Dialog } from "@headlessui/react";
import {
  getDownloadURL,
  getStorage,
  listAll,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { BiImages } from "react-icons/bi";
import { toast } from "sonner";
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "../../redux/slices/api/taskApiSlice";
import { dateFormatter } from "../../utils";
import { firebaseApp} from "../../utils/firebase";
import Button from "../Button";
import Loading from "../Loading";
import ModalWrapper from "../ModalWrapper";
import SelectList from "../SelectList";
import Textbox from "../Textbox";
import UserList from "./UsersSelect";
import DatePicker from "react-datepicker"; // Import Datepicker
import "react-datepicker/dist/react-datepicker.css"; // Import Datepicker styles

const LISTS = ["TODO", "IN PROGRESS", "COMPLETED"];
const CATEGORIES = ["CONSTRUCTION", "DESIGN", "EVENTS", "MARKETING", "BUSINESS", "INFRASTRUCTURE",
  "STARTUP", "SOCIAL MEDIA", "OTHERS"];
const PRIORIRY = ["HIGH", "MEDIUM", "NORMAL", "LOW"];


const AddTask = ({ open, setOpen, task }) => {
  const defaultValues = {
    title: task?.title || "",
    date: dateFormatter(task?.date || new Date()),
    endDate: task?.endDate ? dateFormatter(task.endDate) : "",
    team: [],
    stage: "",
    category: "",
    priority: "",
    description: task?.description || "",
    assets: [],
  };
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues });

  const [stage, setStage] = useState(task?.stage?.toUpperCase() || LISTS[0]);
  const [category, setCategory] = useState(task?.category?.toUpperCase() || CATEGORIES[0]);
  const [team, setTeam] = useState(task?.team || []);
  const [priority, setPriority] = useState(task?.priority?.toUpperCase() || PRIORIRY[2]);
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [startDate, setStartDate] = useState(defaultValues.date); // State for task date
  const [endDate, setEndDate] = useState(defaultValues.endDate); // State for due date

  const [createTask, { isLoading }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  useEffect(() => {
    if (open) {
      fetchFiles(); // Fetch files only when the modal is opened
    }
  }, [open]);

  const fetchFiles = async () => {

    if (!task || !task.title) {
      console.warn("No task or task title available, skipping file fetch.");
      return;
    }
    
    const storage = getStorage(firebaseApp);
    const listRef = ref(storage, `uploads/${task.title}/`);

    try {
      const response = await listAll(listRef);
      const urls = await Promise.all(
        response.items.map(async (item) => {
          const url = await getDownloadURL(item);
          return url;
        })
      );
      setUploadedFiles(urls);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error("Failed to fetch uploaded files.");
    }
  };

    const uploadFile = async (file, title) => {
    const storage = getStorage(firebaseApp);
    const folderName = title || "default"; // Use "default" if title is not provided
    const name = new Date().getTime() + file.name;
    const storageRef = ref(storage, `uploads/${folderName}/${name}`); // Include folderName in the path
    
    const uploadTask = uploadBytesResumable(storageRef, file);
  
    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          console.log("Uploading...");
        },
        (error) => {
          console.error("Upload error:", error);
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadedFiles((prev) => [...prev, downloadURL]);
          resolve();
        }
      );
    });
  };

  const handleOnSubmit = async (data) => {
    setUploading(true);

    try {
      await Promise.all(assets.map((file) => uploadFile(file, data.title)));
      const newData = {
        ...data,
        date: startDate,
        endDate: endDate,
        assets: [...uploadedFiles],
        team,
        stage,
        category,
        priority,
      };

      const res = task?._id
        ? await updateTask({ ...newData, _id: task._id }).unwrap()
        : await createTask(newData).unwrap();

      toast.success(res.message);
      setTimeout(() => {
        setOpen(false);
        resetForm();
      }, 500);
    } catch (err) {
      console.error("Error uploading files:", err.message);
      toast.error(err?.data?.message || "An error occurred.");
    } finally {
      setUploading(false);
    }
  };
  
  const handleSelect = (e) => {
    const files = Array.from(e.target.files);
    setAssets(files);
  };

  const resetForm = () => {
    setAssets([]);
    setUploadedFiles([]);
    setStage(LISTS[0]);
    setTeam([]);
    setPriority(PRIORIRY[2]);
    // Reset other form states as necessary
  };

  return (
    <>
      <ModalWrapper open={open} setOpen={setOpen}>
        <form onSubmit={handleSubmit(handleOnSubmit)} className=''>
          <Dialog.Title
            as='h2'
            className='text-base font-bold leading-6 text-gray-900 mb-4'
          >
            {task ? "UPDATE TASK" : "ADD TASK"}
          </Dialog.Title>
          <div className='mt-2 flex flex-col gap-6'>
            <Textbox
              placeholder='Project title'
              type='text'
              name='title'
              label='Project Title'
              className='w-full rounded'
              register={register("title", {
                required: "Title is required!",
              })}
              error={errors.title ? errors.title.message : ""}
            />
            <SelectList
                label='Category'
                lists={CATEGORIES}
                selected={category}
                setSelected={setCategory}
              />
          
            <UserList setTeam={setTeam} team={team} />
            <div className='flex gap-4'>
              <SelectList
                label='Project Stage'
                lists={LISTS}
                selected={stage}
                setSelected={setStage}
              />
              <SelectList
                label='Priority Level'
                lists={PRIORIRY}
                selected={priority}
                setSelected={setPriority}
              />
            </div>
            
            <div className="flex gap-4">
              <div className="w-full">
                <label className="block text-sm font-medium text-gray-700">
                  Task Date
                </label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  minDate={new Date()} // Disable past dates
                  dateFormat="yyyy-MM-dd"
                  className="w-full rounded border-gray-300"
                />
              </div>
              <div className="w-full">
                <label className="block text-sm font-medium text-gray-700">
                  Due Date
                </label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  minDate={startDate || new Date()} // Ensure end date is not before start date
                  dateFormat="yyyy-MM-dd"
                  className="w-full rounded border-gray-300"
                />
              </div>
              <div className='w-full flex items-center justify-center mt-4'>
                <label
                  className='flex items-center gap-1 text-base text-ascent-2 hover:text-ascent-1 cursor-pointer my-4'
                  htmlFor='imgUpload'
                >
                  <input
                    type='file'
                    className='hidden'
                    id='imgUpload'
                    onChange={(e) => handleSelect(e)}
                    accept='*'
                    multiple={true}
                  />
                  <BiImages />
                  <span>Add Assets</span>
                </label>
              </div>
            </div>
          </div>
          
          <Textbox
            placeholder=''
            type='textarea'
            name='description'
            label='Project Description'
            className='w-full rounded'
            register={register("description")}
            error={errors.description ? errors.description.message : ""}
          />


          {isLoading || isUpdating || uploading ? (
            <div className='py-4'>
              <Loading />
            </div>
          ) : (
            <div className='bg-gray-50 py-6 sm:flex sm:flex-row-reverse gap-4'>
              <Button
                label='Submit'
                type='submit'
                className='bg-blue-600 px-8 text-sm font-semibold text-white hover:bg-blue-700  sm:w-auto'
              />

            <Button
              type='button'
              className='bg-white px-5 text-sm font-semibold text-gray-900 sm:w-auto'
              onClick={() => {
                setOpen(false);
                resetForm(); // Reset the form when closing
              }}
              label='Cancel'
            />
            </div>
          )}
        </form>
      </ModalWrapper>
    </>
  );
};

export default AddTask;
