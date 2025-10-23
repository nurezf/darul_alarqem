import jwt from "jsonwebtoken";
import Admin from "../models/admin.model.js";

// Middleware to protect admin routes
export const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach admin to the request (excluding password)
      req.admin = await Admin.findById(decoded.adminId).select("-password");

      if (!req.admin) {
        return res
          .status(401)
          .json({ message: "Not authorized, admin not found" });
      }

      next();
    } catch (error) {
      console.error("Token verification error:", error);
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};
