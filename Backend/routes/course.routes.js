import express from "express";
import {
  createCourse,
  getAllCourses,
  getCourseById,
  deleteCourse,
  updateCourse,
  createCourseDescription,
} from "../controller/course.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// All course routes are protected by admin authentication
router.route("/").post(protectAdmin, createCourse).get(getAllCourses);
router
  .route("/:id")
  .get(protectAdmin, getCourseById)
  .delete(protectAdmin, deleteCourse)
  .put(updateCourse);
router.route("/description").post(createCourseDescription);

// Export the router
export default router;
