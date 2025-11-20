import mongoose from "mongoose";
import Student from "../models/student.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const getAllStudent = async (req, res) => {
  try {
    const student = await Student.find();
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching companies", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate request body
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user in database
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, student.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { studentId: student._id, email: student.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Attach token to response or request object for further use
    req.user = { studentId: student._id, email: student.email, token }; // Optional: Attach to req for next middleware
    res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

export const getStudentById = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching student", error: error.message });
  }
};
export const createStudent = async (req, res) => {
  const { name, password, email, phone, gender, status, type, age, address } =
    req.body;

  try {
    // ✅ Validate required fields
    if (!name || !password || !email) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    // ✅ Check if email already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // ✅ Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ✅ Create new student
    const newStudent = new Student({
      name,
      password: hashedPassword,
      email,
      phone,
      gender,
      status,
      type,
      age,
      address,
    });

    const savedStudent = await newStudent.save();

    // ✅ Create JWT token (valid for 7 days)
    const token = jwt.sign(
      { id: savedStudent._id, email: savedStudent.email, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ Return token + student data
    res.status(201).json({
      message: "Student created successfully",
      student: savedStudent,
      token,
    });
  } catch (error) {
    console.error("Error creating student:", error);
    res.status(500).json({
      message: "Error creating student",
      error: error.message,
    });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json({ message: "student deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting student", error: error.message });
  }
};

export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, password, email, phone, gender, status, type, age, address } =
    req.body;
  try {
    const student = await Student.findByIdAndUpdate(
      id,
      {
        name,
        password,
        email,
        phone,
        gender,
        status,
        type,
        age,
        address,
      },
      { new: true }
    );
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating student", error: error.message });
  }
};



