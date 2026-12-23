import Course from "../models/course.model.js";
import CourseDescription from "../models/coursedescription.model.js";
import mongoose from "mongoose";
import { courseLessons, normalizeCategory, reconcileLessons } from "../utils/lessons.js";
import Student from "../models/student.model.js";

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Admin)
export const createCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      schedule,
      instructor,
      price,
      duration,
      image,
      category,
      videoUrl,
    } = req.body;

    // Basic validation
    if (
      !title ||
      !description ||
      !schedule ||
      !instructor ||
      !price ||
      !duration ||
      !image ||
      !category ||
      !Array.isArray(videoUrl) || !videoUrl.length || !videoUrl.every((url) => typeof url === "string" && url.length)
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newCourse = new Course({
      title,
      description,
      schedule,
      instructor,
      price,
      duration,
      image,
      category: normalizeCategory(category),
      videoUrl,
      lessons: reconcileLessons(null, [], videoUrl),
    });

    await newCourse.save();
    res.status(201).json(newCourse);
  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private (Admin)
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({});
    res.status(200).json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getCourseCatalog = async (_req, res) => {
  try {
    const courses = await Course.find({})
      .select("title description schedule instructor price duration image category")
      .lean();
    res.status(200).json(courses);
  } catch (error) {
    console.error("Error fetching course catalog:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Private (Admin)
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json(course);
  } catch (error) {
    console.error("Error fetching course by ID:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Admin)
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const previous = courseLessons(course);
    if (req.body.videoUrl !== undefined && (!Array.isArray(req.body.videoUrl) ||
        !req.body.videoUrl.length || !req.body.videoUrl.every((url) => typeof url === "string" && url.length))) {
      return res.status(400).json({ message: "Provide at least one video URL" });
    }
    // Preserve legacy index-based progress before changing lesson order.
    if (req.body.videoUrl !== undefined) {
      for (const [index, lesson] of previous.entries()) {
        await Student.updateMany({ "progress.courseId": course._id }, {
          $set: { "progress.$[p].lessonId": lesson._id },
        }, { arrayFilters: [{ "p.courseId": course._id, "p.videoIndex": index, "p.lessonId": null }] });
      }
    }
    const fields = ["title", "description", "schedule", "instructor", "price", "duration", "image", "category", "videoUrl"];
    for (const field of fields) {
      if (req.body[field] !== undefined) course[field] = field === "category" ? normalizeCategory(req.body[field]) : req.body[field];
    }
    if (req.body.videoUrl !== undefined) {
      course.lessons = reconcileLessons(course._id, previous, course.videoUrl);
    } else if (!course.lessons?.length) {
      course.lessons = previous;
    }
    await course.save();
    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const createCourseDescription = async (req, res) => {
  try {
    const { title, description, monthlyPrice, yearlyPrice, duration } =
      req.body;

    if (!title || !description || !monthlyPrice || !yearlyPrice || !duration) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newCourseDescription = new CourseDescription({
      title,
      description,
      monthlyPrice,
      yearlyPrice,
      duration,
    });

    await newCourseDescription.save();
    res.status(201).json(newCourseDescription);
  } catch (error) {
    console.error("Error creating course description:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getCourseDescriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await CourseDescription.findById(id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.status(200).json(course);
  } catch (error) {
    console.error("Error fetching course description by id:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateCourseDescription = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, monthlyPrice, yearlyPrice, duration } =
      req.body;

    const updated = await CourseDescription.findByIdAndUpdate(
      id,
      { title, description, monthlyPrice, yearlyPrice, duration },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: "Course not found" });
    res.status(200).json(updated);
  } catch (error) {
    console.error("Error updating course description:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const deleteCourseDescription = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await CourseDescription.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Course not found" });
    res.status(200).json({ message: "Course description deleted" });
  } catch (error) {
    console.error("Error deleting course description:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getCourseDescription = async (req, res) => {
  try {
    const courses = await CourseDescription.find({});
    res.status(200).json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getCoursesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const normalized = normalizeCategory(category);
    const course = await Course.find({ category: normalized === "hifth" ? { $in: ["hifth", "hith"] } : normalized });
    res.status(200).json(course);
  } catch (error) {
    console.error("Error fetching courses by category:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// NOTE: Update course functionality is not implemented here,
// as the frontend currently only supports create and delete.
// You can add it similarly to other controllers if needed.
// export const updateCourse = async (req, res) => { ... };
