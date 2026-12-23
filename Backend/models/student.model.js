import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["hifth", "nazra", "tajweed", "kitab"],
      required: true,
    },
    status: {
      type: String,
      enum: ["approved", "pending", "rejected"],
      default: "pending",
    },
    password: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    filepath: {
      type: String,
    },
    enrollments: {
      type: [{ courseId: { type: mongoose.Schema.Types.ObjectId, required: true }, enrolledAt: { type: Date, default: Date.now } }],
      default: [],
    },
    payment: {
      status: {
        type: String,
        enum: ["pending", "verified", "rejected"],
        default: "pending",
      },
      document: { type: String }, // URL to uploaded receipt (image/pdf)
      amount: { type: Number },
      accountNumber: { type: String },
      category: { type: String },
      provider: { type: String },
      reference: { type: String },
      verificationRequestId: { type: String },
      courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
      transactionId: { type: String },
      currency: { type: String },
      expectedAmount: { type: Number },
      uploadedAt: { type: Date },
      verifiedAt: { type: Date },
      adminNote: { type: String },
    },
    progress: {
      type: [
        {
          courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
          videoIndex: { type: Number },
          lessonId: { type: mongoose.Schema.Types.ObjectId },
          watchedSeconds: { type: Number, default: 0 },
          durationSeconds: { type: Number, default: 0 },
          completed: { type: Boolean, default: false },
          lastSeenAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model("Student", studentSchema);
export default Student;
