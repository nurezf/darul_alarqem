// routes/progress.js
import express from "express";
import Student from "../models/student.model.js";
import authUser from "../middleware/login.middleware.js";

const router = express.Router();

/**
 * Heartbeat: upsert progress.
 * Body: { courseId, videoIndex, currentTime, duration, ended }
 */
router.post("/heartbeat", authUser, async (req, res) => {
  try {
    const { courseId, videoIndex, currentTime, duration, ended } = req.body;
    const userId = req.user.id;
    if (!courseId || videoIndex == null)
      return res.status(400).json({ error: "Missing fields" });

    const durationSec = Math.floor(duration || 0);
    const currentSec = Math.floor(currentTime || 0);

    const student = await Student.findById(userId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    let progress = student.progress.find(
      (p) => p.courseId.toString() === courseId && p.videoIndex === videoIndex
    );

    if (!progress) {
      progress = {
        courseId,
        videoIndex,
        watchedSeconds: 0,
        durationSeconds: 0,
      };
      student.progress.push(progress);
    }

    // set duration if unknown
    if (
      durationSec &&
      (!progress.durationSeconds || progress.durationSeconds < 1)
    )
      progress.durationSeconds = durationSec;

    // If the video ended, force watchedSeconds to the duration.
    // Otherwise, only increase watchedSeconds (can't fake decreasing).
    if (ended && progress.durationSeconds > 0) {
      progress.watchedSeconds = progress.durationSeconds;
    } else if (currentSec > progress.watchedSeconds) {
      progress.watchedSeconds = Math.min(currentSec, durationSec || currentSec);
    }

    // completion threshold (95%)
    const hasDuration = progress.durationSeconds > 0;
    const threshold = hasDuration
      ? Math.floor(progress.durationSeconds * 0.95) // 95% of the duration
      : 0;
    if (hasDuration && progress.watchedSeconds >= threshold) {
      progress.completed = true;
    }

    progress.lastSeenAt = new Date();
    await student.save();
    return res.json({
      ok: true,
      completed: progress.completed,
      watchedSeconds: progress.watchedSeconds,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

/**
 * Get progress docs for user in course
 */
router.get("/course/:courseId/user/:userId", authUser, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    if (userId !== req.params.userId && !req.user.isAdmin)
      return res.status(403).json({ error: "Forbidden" });

    const student = await Student.findById(userId).lean();
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    const courseProgress = student.progress.filter(
      (p) => p.courseId.toString() === courseId
    );
    return res.json(courseProgress);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/course/:courseId/user/:userId", authUser, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    if (userId !== req.params.userId && !req.user.isAdmin)
      return res.status(403).json({ error: "Forbidden" });
    const { videoIndex, completed } = req.body;
    if (videoIndex == null || completed == null)
      return res.status(400).json({ error: "Missing fields" });
    const student = await Student.findById(userId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const result = await Student.updateOne(
      {
        _id: userId,
        "progress.courseId": courseId,
        "progress.videoIndex": videoIndex,
      },
      { $set: { "progress.$.completed": completed } }
    );
    if (result.nModified === 0) {
      return res.status(404).json({ error: "Progress entry not found" });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
