import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const protectRoute = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in cookies or Authorization header
  if (req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1]; // Extract token after "Bearer"
  }

  if (token) {
    try {
      const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decodedToken.userId).select(
        "isAdmin isTeamLead email"
      );

      if (!user) {
        return res
          .status(404)
          .json({ status: false, message: "User not found" });
      }

      req.user = {
        email: user.email,
        isAdmin: user.isAdmin,
        isTeamLead: user.isTeamLead,
        userId: decodedToken.userId,
      };

      next();
    } catch (error) {
      console.error("Token verification error:", error);
      return res
        .status(401)
        .json({ status: false, message: "Not authorized. Try login again." });
    }
  } else {
    return res
      .status(401)
      .json({ status: false, message: "Not authorized. Try login again." });
  }
});

const isAdminRoute = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    return res.status(401).json({
      status: false,
      message: "Not authorized as admin. Try login as admin.",
    });
  }
};

const isAdminOrTeamLeadRoute = (req, res, next) => {
  if (req.user && (req.user.isAdmin || req.user.isTeamLead)) {
    next();
  } else {
    return res.status(401).json({
      status: false,
      message: "Not authorized. Admin or team lead privileges required.",
    });
  }
};

const isTeamLeadRoute = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.isTeamLead) {
    next();
  } else {
    return res.status(401).json({
      status: false,
      message: "Not authorized as team lead.",
    });
  }
});

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: decoded.id }; // Attach user ID to req.user
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};


export { isAdminRoute, protectRoute, isAdminOrTeamLeadRoute, isTeamLeadRoute, verifyToken };