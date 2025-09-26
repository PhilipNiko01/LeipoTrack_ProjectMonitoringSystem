import { Dialog } from "@headlessui/react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCreateSubTaskMutation } from "../../redux/slices/api/taskApiSlice";
import Button from "../Button";
import ModalWrapper from "../ModalWrapper";
import Textbox from "../Textbox";
import Loading from "../Loading";
import SelectList from "../SelectList";
import UserList from "./TaskUsersSelect";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; // Import CSS for Datepicker

const LISTS = ["IN PROGRESS"];
const DIFFICULTY_LIST = ["LOW", "MEDIUM", "HIGH"];

const AddSubTask = ({ open, setOpen, id }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [addSbTask, { isLoading }] = useCreateSubTaskMutation();
  const [status, setStatus] = useState(LISTS[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTY_LIST[0]); // Default difficulty
  const [team, setTeam] = useState([]); // Initialize state for the selected team
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const handleOnSubmit = async (data) => {
    try {
      const submissionData = { 
        ...data, 
        status: status.toLowerCase(), 
        difficulty: difficulty.toLowerCase(),
        date: startDate, 
        endDate: endDate,
        team, // Include the selected team
      };
      const res = await addSbTask({ data: submissionData, id }).unwrap();
      toast.success(res.message);
      setTimeout(() => {
        setOpen(false);
      }, 500);  
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <ModalWrapper open={open} setOpen={setOpen}>
      <form onSubmit={handleSubmit(handleOnSubmit)}>
        <Dialog.Title as='h2' className='text-base font-bold leading-6 text-gray-900 mb-4'>
          ADD TASK
        </Dialog.Title> 
        <div className='mt-2 flex flex-col gap-6'>
          {/* Title Field */}
          <Textbox
            placeholder='Task title'
            type='text'
            name='title'
            label='Title'
            className='w-full rounded'
            register={register("title", { required: "Title is required!" })}
            error={errors.title ? errors.title.message : ""}
          />

          {/* User Selection */}
          <UserList setTeam={setTeam} team={team} />


          {/* Status Field */}
          <SelectList
            label='Status'
            lists={LISTS}
            selected={status}
            setSelected={setStatus}
          />

           {/* Difficulty Field */}
           <SelectList
            label='Difficulty'
            lists={DIFFICULTY_LIST}
            selected={difficulty}
            setSelected={setDifficulty}
          />

          {/* Project and Due Date Fields */}
          <div className='flex flex-col gap-4'>
            <div className='flex items-center gap-4'>
              {/* Date Picker for Start Date */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-900 mb-2 block">
                  Project Date
                </label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  minDate={new Date()} // Disable past dates
                  placeholderText="Select a date"
                  className="w-full p-2 border rounded text-gray-700"
                />
                {errors.date && (
                  <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
                )}
              </div>

              {/* Date Picker for End Date */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-900 mb-2 block">
                  Due Date
                </label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  minDate={startDate || new Date()} // Ensure due date is after start date
                  placeholderText="Select a date"
                  className="w-full p-2 border rounded text-gray-700"
                />
                {errors.endDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.endDate.message}</p>
                )}
              </div>
            </div>

            {/* Tag Field */}
            <Textbox
              placeholder='Tag'
              type='text'
              name='tag'
              label='Tag'
              className='w-full rounded'
              register={register("tag", { required: "Tag is required!" })}
              error={errors.tag ? errors.tag.message : ""}
            />
          </div>
        </div>

        {/* Action Buttons */}
        {isLoading ? (
          <Loading />
        ) : (
          <div className='py-3 mt-4 flex sm:flex-row-reverse gap-4'>
            <Button
              type='submit'
              className='bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 sm:ml-3 sm:w-auto'
              label='Add Task'
            />
            <Button
              type='button'
              className='bg-white border text-sm font-semibold text-gray-900 sm:w-auto'
              onClick={() => setOpen(false)}
              label='Cancel'
            />
          </div>
        )}
      </form>
    </ModalWrapper>
  );
};

export default AddSubTask;
