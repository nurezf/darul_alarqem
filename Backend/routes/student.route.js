import express from "express";
import {
  getAllStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  login,
  uploadScreenshot,
} from "../controller/student.controller.js";
import authUser from "../middleware/login.middleware.js";
import Student from "../models/student.model.js";
import upload from "../middleware/multer.middleware.js";

const router = express.Router();

// Define routes for Student operations
router.post("/login", login);
router.get("/", getAllStudent); // Get all companies
router.post("/", createStudent); // Create a new Student
router.put("/:id", updateStudent); // Update Student by ID
router.delete("/:id", deleteStudent); // Delete Student by ID
router.post(
  "/uploadScreenshot",
  authUser,
  upload.single("screenshot"),
  uploadScreenshot
); // Upload screenshot for a Student

router.get("/:id", authUser, async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findById(id).select("-password");
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching student", error: error.message });
  }
});

// Export the router
export default router;
