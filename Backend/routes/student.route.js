import express from "express";
import {
  getAllStudent,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../controller/student.controller.js";

const router = express.Router();

// Define routes for Student operations
router.get("/", getAllStudent); // Get all companies
router.get("/:id", getStudentById); // Get Student by ID
router.post("/", createStudent); // Create a new Student
router.put("/:id", updateStudent); // Update Student by ID
router.delete("/:id", deleteStudent); // Delete Student by ID

// Export the router
export default router;
