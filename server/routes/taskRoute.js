import express from "express";
import {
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
  changeSubtaskStatus,
  getCalendarTasks,
  deleteSubtask,
} from "../controllers/taskController.js";
import { isAdminRoute, protectRoute, isTeamLeadRoute, isAdminOrTeamLeadRoute } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get('/calendar-tasks', protectRoute, getCalendarTasks); // New route for calendar tasks

router.post("/create", protectRoute, isAdminOrTeamLeadRoute, createTask);
router.post("/duplicate/:id", protectRoute, isAdminOrTeamLeadRoute, duplicateTask);
router.post("/activity/:id", protectRoute, postTaskActivity);

router.get("/dashboard", protectRoute, dashboardStatistics);
router.get("/", protectRoute, getTasks);
router.get("/:id", protectRoute, getTask);


router.put("/change-status/:id", protectRoute, changeSubtaskStatus); // New route for changing subtask status

router.put("/create-subtask/:id", protectRoute, isAdminOrTeamLeadRoute, createSubTask);
// router.put("/update-subtask/:id", protectRoute, updateSubTask)
router.put("/update/:id", protectRoute, isAdminOrTeamLeadRoute, updateTask);
router.put("/change-stage/:id", protectRoute, updateTaskStage);
router.put("/:id", protectRoute, isAdminOrTeamLeadRoute, trashTask);


// Add the new change status route for subtasks

router.delete(
  "/delete-restore/:id?",
  protectRoute,
  isAdminOrTeamLeadRoute,
  deleteRestoreTast
);

router.delete("/delete-subtask/:id", protectRoute, deleteSubtask)

export default router;
