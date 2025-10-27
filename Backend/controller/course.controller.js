import Course from "../models/course.model.js";
import CourseDescription from "../models/coursedescription.model.js";
import mongoose from "mongoose";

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
      !videoUrl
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
      category,
      videoUrl,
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

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Return the modified document
        runValidators: true, // Run schema validators on update
      }
    );

    res.status(200).json(updatedCourse);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const createCourseDescription = async (req, res) => {
  try {
    const { title, description, monthlyPrice, yearlyPrice, duration } =
      req.body;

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
  }
};

// NOTE: Update course functionality is not implemented here,
// as the frontend currently only supports create and delete.
// You can add it similarly to other controllers if needed.
// export const updateCourse = async (req, res) => { ... };
