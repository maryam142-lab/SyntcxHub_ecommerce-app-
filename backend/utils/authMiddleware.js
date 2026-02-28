const jwt = require("jsonwebtoken");
const User = require("../models/User");
const connectDB = require("./db");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ success: false, message: "JWT secret is missing" });
    }

    await connectDB();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  } else {
    return res.status(403).json({ success: false, message: "Not authorized as an admin" });
  }
};

const registrationRoleGuard = async (req, res, next) => {
  req.registrationRole = "user";

  const requestedRole = typeof req.body?.role === "string" ? req.body.role.trim().toLowerCase() : "user";
  if (requestedRole !== "admin") {
    return next();
  }

  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return next();
  }

  if (!process.env.JWT_SECRET) {
    return next();
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    await connectDB();

    const requester = await User.findById(decoded.id).select("role");
    if (requester && requester.role === "admin") {
      req.registrationRole = "admin";
    }
  } catch (error) {
    // Ignore invalid token for public register flow and keep role as "user".
  }

  return next();
};

module.exports = { protect, admin, registrationRoleGuard };
