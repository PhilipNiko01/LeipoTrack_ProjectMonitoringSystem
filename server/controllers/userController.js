import asyncHandler from "express-async-handler";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import createJWT from "../utils/index.js";
import Notice from "../models/notis.js";
import sendVerificationEmail from "../utils/mailer.js";

const JWT_SECRET = process.env.JWT_SECRET; // Ensure you have this in your .env file

// Helper to generate activation token
// const generateActivationToken = (user) => {
//   const payload = {
//     userId: user._id,
//     activationToken: user.activationToken, // Include activationToken if it exists
//   };

//   return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
// };
const generateActivationToken = (userId, activationToken) => {
  return jwt.sign({ userId, activationToken }, process.env.JWT_SECRET, {
    expiresIn: '1d', // Optional: set expiration if needed
  });
};


// POST request - login user
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res
      .status(401)
      .json({ status: false, message: "Invalid email or password." });
  }

  if (!user?.isActive) {
    return res.status(401).json({
      status: false,
      message: "Please activate your account before logging in.",
    });
  }

  const isMatch = await user.matchPassword(password);

  if (user && isMatch) {
    createJWT(res, user._id);

    user.password = undefined;

    res.status(200).json(user);
  } else {
    return res
      .status(401)
      .json({ status: false, message: "Invalid email or password" });
  }
});


// POST - Register a new user
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, title } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ status: false, message: "Email address already exists" });
  }

  // Default role to 'User' if not provided
  const userRole = role || 'User';

  // Create the new user
  const user = await User.create({
    name,
    email,
    password,
    role: userRole,
    title,
    isActive: false, // Default to inactive
  });

  if (user) {
    // Generate a random activation token
    const activationToken = crypto.randomBytes(32).toString('hex'); // Generating a random token

    // Save the activation token to the user document
    user.activationToken = activationToken;
    await user.save();

    // Generate the activation token for the user
    const token = generateActivationToken(user._id, activationToken);

    // Create the activation link
    const activationLink = `${process.env.CLIENT_URL}/activate/${token}`; // Ensure CLIENT_URL is in .env

    // Prepare email content
    const emailContent = `
      <h1>Welcome to LEiPoTrack, ${name}!</h1>
      <p>Your account has been created successfully. Please activate your account using the link below:</p>
      <a href="${activationLink}">Activate Account</a>
      <p>This link is valid for 24 hours.</p>
    `;

    // Send the activation email
    await sendVerificationEmail(email, "Activate Your Account", emailContent);

    res.status(201).json({
      status: true,
      message: "User registered. Please check your email to activate your account.",
    });
  } else {
    res.status(400).json({ status: false, message: "Invalid user data" });
  }
});

// GET - Activate user account
const activateAccount = asyncHandler(async (req, res) => {
  const { token } = req.params; // Token from URL params

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Log the decoded token to inspect the payload
    console.log('Decoded token:', decoded);

    // Extract userId, email, name, and activationToken from the decoded token
    const { userId, activationToken } = decoded;

    // Ensure the token contains the required information
    if (!userId || !activationToken) {
      return res.status(400).json({ status: false, message: "Invalid token payload" });
    }

    // Find the user by ID, email, name, and activationToken
    const user = await User.findOne({
      _id: userId,
      activationToken,
    });

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    // Activate the account
    user.isActive = true;
    user.activationToken = null; // Clear the activationToken to prevent re-use
    await user.save();

    res.status(200).json({
      status: true,
      message: "User account has been activated successfully",
    });
  } catch (error) {
    console.error("Activation error:", error);
    res.status(400).json({
      status: false,
      message: "Invalid or expired activation token",
    });
  }
});





// POST -  Logout user / clear cookie
const logoutUser = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ message: "Logged out successfully" });
};

// @GET -   Get user profile
// const getUserProfile = asyncHandler(async (req, res) => {
//   const { userId } = req.user;

//   const user = await User.findById(userId);

//   user.password = undefined;

//   if (user) {
//     res.json({ ...user });
//   } else {
//     res.status(404);
//     throw new Error("User not found");
//   }
// });

const getTeamList = asyncHandler(async (req, res) => {
  const { search } = req.query;
  let query = {};

  if (search) {
    const searchQuery = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
        { role: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };
    query = { ...query, ...searchQuery };
  }

  const user = await User.find(query).select("name title role email isActive");

  res.status(201).json(user);
});

// @GET  - get user notifications
const getNotificationsList = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const notice = await Notice.find({
    team: userId,
    isRead: { $nin: [userId] },
  })
    .populate("task", "title")
    .sort({ _id: -1 });

  res.status(201).json(notice);
});

// @GET  - get user notifications
const markNotificationRead = asyncHandler(async (req, res) => {
  try {
    const { userId } = req.user;
    const { isReadType, id } = req.query;

    if (isReadType === "all") {
      await Notice.updateMany(
        { team: userId, isRead: { $nin: [userId] } },
        { $push: { isRead: userId } },
        { new: true }
      );
    } else {
      await Notice.findOneAndUpdate(
        { _id: id, isRead: { $nin: [userId] } },
        { $push: { isRead: userId } },
        { new: true }
      );
    }
    res.status(201).json({ status: true, message: "Done" });
  } catch (error) {
    console.log(error);
  }
});

// PUT - Update user profile
const updateUserProfile = asyncHandler(async (req, res) => {
  const { userId, isAdmin } = req.user;
  const { _id, role } = req.body;

  const id = isAdmin && userId === _id ? userId : isAdmin && userId !== _id ? _id : userId;

  const user = await User.findById(id);

  if (user) {
    user.name = req.body.name || user.name;
    user.title = req.body.title || user.title;
    user.role = role || user.role;

    // Set isAdmin and isTeamLead based on the role
    user.isAdmin = user.role === 'Admin';
    user.isTeamLead = user.role === 'Team Lead';

    const updatedUser = await user.save();

    res.status(201).json({
      status: true,
      message: "Profile Updated Successfully.",
      user: updatedUser,
    });
  } else {
    res.status(404).json({ status: false, message: "User not found" });
  }
});
// PUT - active/disactivate user profile
const activateUserProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id);

  if (user) {
    user.isActive = req.body.isActive;

    await user.save();

    user.password = undefined;

    res.status(201).json({
      status: true,
      message: `User account has been ${
        user?.isActive ? "activated" : "disabled"
      }`,
    });
  } else {
    res.status(404).json({ status: false, message: "User not found" });
  }
});

const changeUserPassword = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1]; // Extract token from Authorization header

  if (!token) {
    return res.status(400).json({ message: "JWT token must be provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Verify token
    const userId = decoded.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update password
    user.password = req.body.password;
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// DELETE - delete user account
const deleteUserProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await User.findByIdAndDelete(id);

  res.status(200).json({ status: true, message: "User deleted successfully" });
});

const getUsers = async (req, res) => {
  try {
    // Fetch users with only the _id, name, and role fields
    const users = await User.find({}, '_id name role');
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// POST - Forgot Password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  // Check if user exists
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ status: false, message: "User not found" });
  }

  // Generate a reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetPasswordToken = jwt.sign(
    { userId: user._id, resetToken },
    JWT_SECRET,
    { expiresIn: "1h" } // Token expires in 1 hour
  );

  // Save the reset token temporarily in the user document
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = Date.now() + 3600000; // Token expires in 1 hour
  await user.save();

  // Prepare the reset password link
  const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`;

  // Prepare email content
  const emailContent = `
    <h1>Password Reset Request</h1>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>If you did not request this, please ignore this email.</p>
  `;

  // Send the reset email
  await sendVerificationEmail(email, "Password Reset Request", emailContent);

  res.status(200).json({
    status: true,
    message: "Password reset link sent to your email address",
  });
});

// POST - Reset Password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    // Verify the reset token
    const decoded = jwt.verify(token, JWT_SECRET);
    const { userId, resetToken } = decoded;

    // Find the user by ID and token
    const user = await User.findOne({
      _id: userId,
      resetPasswordToken: resetToken,
      resetPasswordExpires: { $gt: Date.now() }, // Ensure token is not expired
    });

    if (!user) {
      return res.status(400).json({
        status: false,
        message: "Invalid or expired password reset token",
      });
    }

    // Update the user's password
    user.password = newPassword;
    user.resetPasswordToken = undefined; // Clear the reset token
    user.resetPasswordExpires = undefined; // Clear the expiration time
    await user.save();

    res.status(200).json({
      status: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(400).json({
      status: false,
      message: "Invalid or expired password reset token",
    });
  }
});

export {
  activateUserProfile,
  changeUserPassword,
  deleteUserProfile,
  getTeamList,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
  getNotificationsList,
  markNotificationRead,
  getUsers,
  activateAccount,
  forgotPassword,
  resetPassword,
};
