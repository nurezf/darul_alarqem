import express from "express";
import {
  createCourse,
  getAllCourses,
  getCourseById,
  deleteCourse,
  updateCourse,
  createCourseDescription,
  getCourseDescription,
  getCourseDescriptionById,
  updateCourseDescription,
  deleteCourseDescription,
} from "../controller/course.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// All course routes are protected by admin authentication
router.route("/").post(protectAdmin, createCourse).get(getAllCourses);
router
  .route("/description")
  .post(protectAdmin, createCourseDescription)
  .get(getCourseDescription);

// CRUD for individual course descriptions
router
  .route("/description/:id")
  .get(getCourseDescriptionById)
  .put(updateCourseDescription)
  .delete(protectAdmin, deleteCourseDescription);

router
  .route("/:id")
  .get(protectAdmin, getCourseById)
  .delete(protectAdmin, deleteCourse)
  .put(updateCourse);

// Export the router
export default router;
