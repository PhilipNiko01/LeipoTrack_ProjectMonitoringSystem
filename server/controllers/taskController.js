import asyncHandler from "express-async-handler";
import Notice from "../models/notis.js";
import Task from "../models/taskModel.js";
import User from "../models/userModel.js";
import sendVerificationEmail from "../utils/mailer.js";


const createTask = asyncHandler(async (req, res) => {
  try {
    const { userId } = req.user;
    const { title, team, stage, category, date, endDate, priority, assets, description } = req.body;

    //alert users of the task
    let text = "New project has been assigned to you";
      if (team?.length > 1) {
        text +=  ` and ${team.length - 1} others.`;
      }

      text += ` The project priority is set at ${priority} priority. The project start date is ${new Date(
        date
      ).toDateString()} and is expected to be completed by ${new Date(
        endDate
      ).toDateString()}. Please review and act accordingly. Thank you!`;


    const activity = {
      type: "assigned",
      activity: text,
      by: userId,
    };

    const task = await Task.create({
      title,
      team,
      stage: stage.toLowerCase(),
      category: category.toLowerCase(),
      date,
      endDate,
      priority: priority.toLowerCase(),
      assets,
      description,
      activities: activity,
      createdBy: userId,
    });

    await Notice.create({
      team,
      text,
      task: task._id,
    });

    res
      .status(200)
      .json({ status: true, task, message: "Project created successfully." });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
});

const duplicateTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const task = await Task.findById(id);

    let text = "New project has been assigned to you";
      if (task.team?.length > 1) {
        text +=  ` and ${task.team.length - 1} others.`;
      }

      text += ` The project priority is set at ${task.priority} priority. The project start date is ${new Date(
        task.date
      ).toDateString()} and is expected to be completed by ${new Date(
        task.endDate
      ).toDateString()}. Please review and act accordingly. Thank you!`;

      const activity = {
              type: "assigned",
              activity: text,
              by: userId,
            };
      
            const newTask = await Task.create({
              title: "Duplicate - " + task.title, // Set the title
              date: task.date, // Set the date
              endDate: task.endDate, // Set the endDate
              team: task.team, // Include team
              subTasks: task.subTasks,
              assets: task.assets,
              description: task.description,
              priority: task.priority,
              stage: task.stage,
              category: task.category,
              createdBy: userId, // Set the createdBy field
              activities: [activity], // Initialize with the new activity
            });
      
            await newTask.save();
      
            await Notice.create({
              team: newTask.team,
              text,
              task: newTask._id,
            });
      
            res
              .status(200)
              .json({ status: true, message: "Project duplicated successfully." });
          } catch (error) {
            return res.status(400).json({ status: false, message: error.message });
          }
        });

        const updateTask = asyncHandler(async (req, res) => {
          const { id } = req.params;
          const { title, date, endDate, team, stage, category, priority, assets, description } = req.body;
        
          try {
            const updatedTask = await Task.findByIdAndUpdate(
              id,
              {
                title,
                date,
                endDate,
                priority: priority.toLowerCase(),
                assets,
                stage: stage.toLowerCase(),
                category: category.toLowerCase(),
                description,
                team,
              },
              { new: true, runValidators: true } // Return updated task and validate
            );
        
            if (!updatedTask) {
              return res.status(404).json({ status: false, message: "Task not found." });
            }
        
            res.status(200).json({
              status: true,
              message: "Project updated successfully.",
              task: updatedTask,
            });
          } catch (error) {
            return res.status(400).json({ status: false, message: error.message });
          }
        });

const updateTaskStage = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { stage } = req.body;

    // Use findByIdAndUpdate to update the stage directly
    const task = await Task.findByIdAndUpdate(
      id,
      { stage: stage.toLowerCase() }, // Set the new stage
      { new: true, runValidators: true } // Return the updated document and run validation
    );

    // If the task is not found
    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found." });
    }

    res.status(200).json({ status: true, message: "Project stage changed successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const updateTaskCategory = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { category } = req.body;

    
    const task = await Task.findByIdAndUpdate(
      id,
      { category: category.toLowerCase() }, 
      { new: true, runValidators: true } // Return the updated document and run validation
    );

    // If the task is not found
    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found." });
    }

    res.status(200).json({ status: true, message: "Project category changed successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const createSubTask = asyncHandler(async (req, res) => {
  const { title, team, tag, date, endDate, status, difficulty } = req.body; // Extract status from body
  const { id } = req.params;

  try {
    const newSubTask = {
      title,
      team,
      date,
      endDate,
      tag,
      status: status || "in progress", // Use the status from the request, or default to "IN PROGRESS"
      difficulty: difficulty || "low",
      
    };

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ status: false, message: "Project not found" });
    }

    task.subTasks.push(newSubTask);

    await task.save();

    res.status(200).json({ status: true, message: "Task added successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const getTasks = asyncHandler(async (req, res) => {
  const { userId, isAdmin, isTeamLead } = req.user;
  const { stage, isTrashed, search } = req.query;

  let query = { isTrashed: isTrashed ? true : false };

  // For Admins: Show all tasks
  if (isAdmin) {
    // No additional filtering needed for admins
  } 
  // For Team Leads: Show tasks they created or are assigned to
  else if (isTeamLead) {
    query.$or = [
      { createdBy: userId }, // Tasks created by the team lead
      { team: { $in: [userId] } }, // Tasks assigned to the team lead
    ];
  } 
  // For Regular Users: Show tasks assigned to them
  else {
    query.team = { $in: [userId] };
  }

  // Add filtering by stage if provided
  if (stage) {
    query.stage = stage;
  }

  // Add search functionality if provided
  if (search) {
    const searchQuery = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { stage: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { priority: { $regex: search, $options: "i" } },
      ],
    };
    query = { ...query, ...searchQuery };
  }

  // Execute the query and populate the `team` field in both tasks and subtasks
  const tasks = await Task.find(query)
    .populate({
      path: "team", // Populate the team field of the task
      select: "name title email",
    })
    .populate({
      path: "subTasks.team", // Populate the team field of the subtask
      select: "name title email",
    })
    .sort({ _id: -1 });

  res.status(200).json({
    status: true,
    tasks,
  });
});


const getTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate({
        path: "team", // Populate the team field of the task
        select: "name title role email",
      })
      .populate({
        path: "activities.by", // Populate the activities' 'by' field (optional)
        select: "name",
      })
      .populate({
        path: "subTasks.team", // Populate the team field of the subtask
        select: "name title role email",
      })
      .sort({ _id: -1 });

    res.status(200).json({
      status: true,
      task,
    });
  } catch (error) {
    console.log(error);
    throw new Error("Failed to fetch task", error);
  }
});


const postTaskActivity = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;
  const { type, activity } = req.body;

  try {
    const task = await Task.findById(id);

    const data = {
      type,
      activity,
      by: userId,
    };
    task.activities.push(data);

    await task.save({ validateModifiedOnly: true });

    res
      .status(200)
      .json({ status: true, message: "Activity posted successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const trashTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    // Use findByIdAndUpdate to directly update the document
    const task = await Task.findByIdAndUpdate(
      id,
      { isTrashed: true }, // Set isTrashed to true
      { new: true, runValidators: true } // Return the updated document and run validators
    );

    // Check if the task was found and updated
    if (!task) {
      return res.status(404).json({ status: false, message: 'Task not found.' });
    }

    res.status(200).json({
      status: true,
      message: `Task trashed successfully.`,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const deleteRestoreTast = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { actionType } = req.query;

    if (actionType === "delete") {
      await Task.findByIdAndDelete(id);
    } else if (actionType === "deleteAll") {
      await Task.deleteMany({ isTrashed: true, createdBy: userId });
    } else if (actionType === "restore") {
      const resp = await Task.findById(id);

      resp.isTrashed = false;

      resp.save();
    } else if (actionType === "restoreAll") {
      await Task.updateMany(
        { isTrashed: true, createdBy: userId  },
        { $set: { isTrashed: false } }
      );
    }

    res.status(200).json({
      status: true,
      message: `Project deleted successfully.`,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const dashboardStatistics = asyncHandler(async (req, res) => {
  try {
    const { userId, isAdmin } = req.user;

    // Fetch all tasks from the database
    const allTasks = isAdmin
      ? await Task.find({
          isTrashed: false,
        })
          .populate({
            path: "team",
            select: "name role title email",
          })
          .sort({ _id: -1 })
      : await Task.find({
          isTrashed: false,
          team: { $all: [userId] },
        })
          .populate({
            path: "team",
            select: "name role title email",
          })
          .sort({ _id: -1 });

    const users = await User.find({ isActive: true })
      .select("name title role isActive createdAt")
      .limit(10)
      .sort({ _id: -1 });

    // Group tasks by stage and calculate counts
    const groupedTasks = allTasks?.reduce((result, task) => {
      const stage = task.stage;

      if (!result[stage]) {
        result[stage] = 1;
      } else {
        result[stage] += 1;
      }

      return result;
    }, {});

    const graphData = Object.entries(
      allTasks?.reduce((result, task) => {
        const { priority } = task;
        result[priority] = (result[priority] || 0) + 1;
        return result;
      }, {})
    ).map(([name, total]) => ({ name, total }));

    // Generate pie data for stage distribution
    const pieData = [
      { name: "Total Tasks", value: allTasks.length }, // First level: total number of tasks
      ...Object.entries(groupedTasks).map(([stage, count]) => ({
        name: stage,
        value: count,
      })), // Second level: task count per stage
    ];

    // Calculate total tasks
    const totalTasks = allTasks.length;
    const last10Task = allTasks?.slice(0, 10);

    // Combine results into a summary object
    const summary = {
      totalTasks,
      last10Task,
      users: isAdmin ? users : undefined,
      tasks: groupedTasks,
      graphData,
      pieData,
    };

    res
      .status(200)
      .json({ status: true, ...summary, message: "Successfully." });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
});

const changeSubtaskStatus = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Status is required" });

    const task = await Task.findOne({ "subTasks._id": id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const subtask = task.subTasks.id(id);
    subtask.status = status;
   
      // Save only modified fields, skipping required validation on unchanged fields
      await task.save({ validateModifiedOnly: true });

    res.status(200).json({ message: "Task status updated successfully", subtask });
  } catch (error) {
    console.error("Error changing task status:", error);
    res.status(500).json({ message: "Server error" });
  }
});

const getCalendarTasks = asyncHandler(async (req, res) => {
  try {
      const { userId, isAdmin, isTeamLead } = req.user; // Assuming you have this data in req.user
      let tasks;

      if (isAdmin) {
          // Admin: Fetch all non-trashed tasks
          tasks = await Task.find(
              { isTrashed: false },
              '_id title date endDate stage'
          );
      } else if (isTeamLead) {
          // Team Lead: Fetch tasks created by the team lead
          tasks = await Task.find(
              { isTrashed: false, createdBy: userId },
              '_id title date endDate stage'
          );
      } else {
          // Regular user: Fetch tasks assigned to the user
          tasks = await Task.find(
              { isTrashed: false, team: { $in: [userId] } },
              '_id title date endDate stage'
          );
      }

      res.status(200).json({
          status: true,
          tasks,
      });
  } catch (error) {
      console.error('Failed to fetch calendar tasks:', error.message); // Log the error message
      res.status(500).json({
          message: 'Failed to fetch calendar tasks',
          error: error.message,
      });
  }
});

const deleteSubtask = asyncHandler(async (req, res) => {
  const { taskId, subTaskId } = req.params;

  try {
    // Find the task by ID
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found." });
    }

    // Filter out the subtask to be deleted
    task.subTasks = task.subTasks.filter((subtask) => subtask._id.toString() !== subTaskId);

    // Save the updated task
    await task.save();

    res.status(200).json({
      status: true,
      message: "Subtask deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

// const updateSubTask = asyncHandler(async (req, res) => {
//   const { taskId, subTaskId } = req.params;
//   const { title, tag, date, endDate, status, difficulty } = req.body;

//   try {
//     // Find the task by ID
//     const task = await Task.findById(taskId);

//     if (!task) {
//       return res.status(404).json({ status: false, message: "Task not found." });
//     }

//     // Find the subtask to update
//     const subTask = task.subTasks.find((subtask) => subtask._id.toString() === subTaskId);

//     if (!subTask) {
//       return res.status(404).json({ status: false, message: "Subtask not found." });
//     }

//     // Update the subtask fields
//     subTask.title = title || subTask.title;
//     subTask.tag = tag || subTask.tag;
//     subTask.date = date || subTask.date;
//     subTask.endDate = endDate || subTask.endDate;
//     subTask.status = status || subTask.status;
//     subTask.difficulty = difficulty || subTask.difficulty;

//     // Save the updated task
//     await task.save();

//     res.status(200).json({
//       status: true,
//       message: "Subtask updated successfully.",
//     });
//   } catch (error) {
//     return res.status(400).json({ status: false, message: error.message });
//   }
// });


const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, title, role } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const user = await User.create({ name, email, password, title, role });
  if (user) {
    // Send verification email
    const emailContent = `<h1>Welcome to LEiPoTrack, ${name}!</h1><p>Your account has been created successfully.</p>`;
    await sendVerificationEmail(email, "Account Created Successfully", emailContent);

    res.status(201).json({ message: "User registered successfully" });
  } else {
    res.status(400).json({ message: "Failed to register user" });
  }
});



export {
  createSubTask,
  createTask,
  dashboardStatistics,
  deleteRestoreTast,
  duplicateTask,
  getTask,
  getTasks,
  postTaskActivity,
  trashTask,  
  updateTask,
  updateTaskStage,
  updateTaskCategory,
  changeSubtaskStatus,
  getCalendarTasks,
  deleteSubtask,
  registerUser,
};
