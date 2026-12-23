import express from "express";
import {
  getAllStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  login,
  uploadScreenshot,
  updateProfile,
  getStudentById,
  updateStudentStatus,
  getProfile,
  studentStat,
} from "../controller/student.controller.js";
import authUser from "../middleware/login.middleware.js";
import Student from "../models/student.model.js";
import upload from "../middleware/multer.middleware.js";
import { verifyPayment } from "../controller/payment.controller.js";

const router = express.Router();

// Define routes for Student operations
router.post("/login", login);
router.post("/verifyPayment", authUser, verifyPayment);
router.get("/", getAllStudent); // Get all companies
router.post("/", createStudent); // Create a new Student
router.get("/stats", studentStat); // Get student statistics
router.post(
  "/uploadScreenshot",
  authUser,
  upload.single("screenshot"),
  uploadScreenshot
); // Upload screenshot for a Student
router.post(
  "/uploadPayment",
  authUser,
  upload.single("paymentDocument"),
  (req, res, next) => {
    import("../controller/student.controller.js").then((mod) =>
      mod.uploadPayment(req, res, next)
    );
  }
);
router.get("/payment-info", authUser, (req, res, next) => {
  import("../controller/student.controller.js").then((mod) =>
    mod.getPaymentInfo(req, res, next)
  );
});
router.get("/profile", authUser, getProfile); // Get Student profile
router.put("/profile/update", authUser, updateProfile); // Update Student profile
router.put("/:id", updateStudent); // Update Student by ID
router.put("/:id/status", updateStudentStatus); // Update Student status by ID
router.delete("/:id", deleteStudent); // Delete Student by ID

router.get("/:id", authUser, getStudentById);

// Export the router
export default router;
