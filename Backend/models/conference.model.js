import mongoose from "mongoose";

const conferenceSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    link: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    recipients: [
      {
        email: { type: String },
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
      },
    ],
    scheduledAt: { type: Date },
    expiresAt: { type: Date },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Optional TTL: documents will be removed by Mongo when expiresAt passes if set
// Note: TTL index requires a Date field. If you want auto-delete, uncomment below.
// conferenceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Conference = mongoose.model("Conference", conferenceSchema);
export default Conference;
