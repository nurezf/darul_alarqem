import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/Student.model.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const authUser = async (req, res, next) => {
  const { token } = req.headers;

  if (!token) {
    return res.json({ success: false, message: "Not Authorized Login Again" });
  }

  try {
    const token_decode = jwt.verify(token, process.env.JWT_SECRET);
    req.body.userId = token_decode.id;
    next();
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export default authUser;
