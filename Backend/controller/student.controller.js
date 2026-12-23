import mongoose from "mongoose";
import Student from "../models/student.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cloudinary from "../config/cloudinary.config.js";
import Course from "../models/course.model.js";
import { normalizeCategory } from "../utils/lessons.js";

// Helper function to upload to Cloudinary
// Same file or utils/cloudinaryUpload.js
export const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const isPdf = file.mimetype === "application/pdf";
    const resourceType = isPdf ? "raw" : "image";
    const folder = isPdf
      ? "darul_alarqem/payments"
      : "darul_alarqem/screenshots";
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            return reject(error);
          }
          resolve(result);
        }
      )
      .end(file.buffer);
  });
};

// Helper function to delete from Cloudinary
const deleteFromCloudinary = async (url) => {
  try {
    // Extract public_id from Cloudinary URL
    const publicId = url.split("/").pop().split(".")[0];
    const fullPublicId = `darul_alarqem/${publicId}`;

    const result = await cloudinary.uploader.destroy(fullPublicId);
    return result;
  } catch (error) {
    debug("Error deleting from Cloudinary: %s", error.message);
    throw error;
  }
};

export const getAllStudent = async (req, res) => {
  try {
    // Support filtering by course type and status via query params
    // Example: GET /api/student?type=hifth&status=approved
    const filter = {};
    const { type, status } = req.query;
    if (type) filter.type = type;
    if (status) filter.status = status;
    const student = await Student.find(filter);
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

export const uploadScreenshot = async (req, res) => {
  const { id } = req.user; // Assuming auth middleware sets req.user
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    console.log("File received:", req.file);
    // Upload to Cloudinary
    const result = await uploadToCloudinary(req.file);
    // Update student's filepath
    const student = await Student.findByIdAndUpdate(
      id,
      { filepath: result.secure_url },
      { new: true }
    );
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json({
      message: "Screenshot uploaded successfully",
      filepath: result.secure_url,
    });
  } catch (error) {
    console.error("Error uploading screenshot:", error);
    res
      .status(500)
      .json({ message: "Error uploading screenshot", error: error.message });
  }
};

// Upload payment receipt/document
export const uploadPayment = async (req, res) => {
  const { id } = req.user;
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await uploadToCloudinary(req.file);

    // Optional body fields: amount, accountNumber
    const { amount, accountNumber } = req.body;

    const student = await Student.findById(id);
    if (!student) return res.status(404).json({ message: "student not found" });

    student.payment = {
      status: "pending",
      document: result.secure_url,
      amount: amount ? Number(amount) : undefined,
      accountNumber: accountNumber || undefined,
      category: student.type,
      uploadedAt: new Date(),
    };

    await student.save();

    return res
      .status(200)
      .json({ message: "Payment uploaded", payment: student.payment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

// Return payment info for authenticated student: registered category, price suggestion, and account numbers
export const getPaymentInfo = async (req, res) => {
  try {
    const { id } = req.user;
    const student = await Student.findById(id).lean();
    if (!student) return res.status(404).json({ message: "student not found" });

    const category = normalizeCategory(student.type);
    const courses = await Course.find({
      category: category === "hifth" ? { $in: ["hifth", "hith"] } : category,
    }).select("_id title price category").lean();
    const suggestedPrice = courses[0]?.price ?? null;

    let accounts = [];
    try {
      const configured = JSON.parse(process.env.PAYMENT_ACCOUNTS_JSON || "[]");
      if (Array.isArray(configured)) {
        accounts = configured.filter((account) =>
          account && typeof account.bank === "string" &&
          typeof account.accountNumber === "string" && typeof account.name === "string"
        );
      }
    } catch {
      console.error("PAYMENT_ACCOUNTS_JSON must be a JSON array");
    }

    return res.json({
      studentId: student._id,
      name: student.name,
      category: student.type,
      suggestedPrice,
      courses,
      paymentStatus: student.payment || null,
      accounts,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

export const updateStudentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const student = await Student.findByIdAndUpdate(
      id,
      { status: status },
      { new: true }
    );
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating student status", error: error.message });
  }
};

export const studentStat = async (req, res) => {
  try {
    const data = await Student.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 },
        },
      },
    ]);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  const { id } = req.user;
  const { name, phone, gender, age, address } = req.body;
  try {
    const student = await Student.findByIdAndUpdate(
      id,
      { name, phone, gender, age, address },
      { new: true }
    );
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};

export const getProfile = async (req, res) => {
  const { id } = req.user;
  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching profile", error: error.message });
  }
};
