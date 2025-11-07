// models/Progress.js
import mongoose from "mongoose";

const ProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
  },
  videoIndex: { type: Number, required: true },
  watchedSeconds: { type: Number, default: 0 },
  durationSeconds: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  lastSeenAt: { type: Date, default: Date.now },
});

ProgressSchema.index(
  { userId: 1, courseId: 1, videoIndex: 1 },
  { unique: true }
);

export default mongoose.models.Progress ||
  mongoose.model("Progress", ProgressSchema);
