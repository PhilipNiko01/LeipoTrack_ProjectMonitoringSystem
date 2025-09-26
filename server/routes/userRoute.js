import express from "express";
import {
  activateUserProfile,
  changeUserPassword,
  deleteUserProfile,
  getNotificationsList,
  getTeamList,
  getUsers,
  loginUser,
  logoutUser,
  markNotificationRead,
  registerUser,
  updateUserProfile,
  activateAccount,
  forgotPassword,
  resetPassword,
} from "../controllers/userController.js";
import { isAdminRoute, protectRoute, isTeamLeadRoute, isAdminOrTeamLeadRoute } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/forgot-password", forgotPassword); // Forgot password route
router.post("/reset-password", resetPassword);   // Reset password route

router.get('/users', protectRoute, getUsers);
router.get("/get-team", protectRoute, isAdminOrTeamLeadRoute, getTeamList);
router.get("/notifications", protectRoute, getNotificationsList);
router.get("/activate/:token", activateAccount);

router.put("/profile", protectRoute, updateUserProfile);
router.put("/read-noti", protectRoute, markNotificationRead);
router.put("/change-password", changeUserPassword);

//   FOR ADMIN ONLY - ADMIN ROUTES
router
  .route("/:id")
  .put(protectRoute, isAdminRoute, activateUserProfile)
  .delete(protectRoute, isAdminRoute, deleteUserProfile);

export default router;
