import Conference from "../models/conference.model.js";
import Student from "../models/student.model.js";
import { sendMail } from "../utils/mailer.js";
import crypto from "crypto";

async function generateNumericRoomId() {
  // Try up to 10 times to generate a unique 3-6 digit numeric id
  for (let i = 0; i < 10; i++) {
    // produce number between 100 and 999999 (3 to 6 digits)
    const num = Math.floor(Math.random() * (999999 - 100 + 1)) + 100;
    const asStr = String(num);
    const exists = await Conference.findOne({ roomId: asStr }).lean();
    if (!exists) return asStr;
  }
  // fallback to timestamp-based id
  return String(Date.now()).slice(-6);
}

export async function createConference(req, res) {
  try {
    const {
      title,
      recipients = [],
      scheduledAt,
      roomId: providedRoomId,
    } = req.body;
    if (!title) return res.status(400).json({ message: "title required" });

    // If admin provided a roomId, validate it's 3-6 digits and unique
    let roomId;
    if (providedRoomId) {
      const asStr = String(providedRoomId).trim();
      if (!/^\d{3,6}$/.test(asStr)) {
        return res
          .status(400)
          .json({ message: "roomId must be a 3-6 digit number" });
      }
      const exists = await Conference.findOne({ roomId: asStr }).lean();
      if (exists)
        return res.status(409).json({ message: "roomId already exists" });
      roomId = asStr;
    } else {
      roomId = await generateNumericRoomId();
    }

    const link = `${
      process.env.FRONTEND_ORIGIN || "http://localhost:3000"
    }/student/video/room/${roomId}`;

    // Normalize recipients: allow array of studentIds or emails
    const normalized = [];
    for (const r of recipients) {
      if (r.studentId) {
        const student = await Student.findById(r.studentId).lean();
        if (student)
          normalized.push({ studentId: student._id, email: student.email });
      } else if (r.email) {
        // try to find student by email
        const student = await Student.findOne({ email: r.email }).lean();
        normalized.push({ studentId: student?._id, email: r.email });
      }
    }

    const expiresAt = scheduledAt
      ? new Date(new Date(scheduledAt).getTime() + 1000 * 60 * 60 * 4)
      : undefined; // default 4h

    const conf = await Conference.create({
      roomId,
      title,
      link,
      createdBy: req.admin?._id || req.user?.id,
      recipients: normalized,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      expiresAt,
    });

    // send emails (best-effort)
    for (const r of normalized) {
      try {
        await sendMail({
          to: r.email,
          subject: `Conference: ${title}`,
          text: `You are invited to join the conference: ${title}\nLink: ${link}`,
          html: `<p>You are invited to join the conference: <strong>${title}</strong></p><p><a href=\"${link}\">Join Room</a></p>`,
        });
      } catch (err) {
        console.warn(
          "Failed to send conference email to",
          r.email,
          err?.message || err
        );
      }
    }

    return res.status(201).json(conf);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}

export async function getMyConferences(req, res) {
  try {
    const userEmail = req.user?.email;
    if (!userEmail) return res.status(401).json({ message: "unauthenticated" });

    const confs = await Conference.find({
      "recipients.email": userEmail,
      active: true,
    })
      .sort({ scheduledAt: 1 })
      .lean();
    return res.json(confs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}

export async function finishConference(req, res) {
  try {
    const { id } = req.params;
    const conf = await Conference.findById(id);
    if (!conf) return res.status(404).json({ message: "not found" });
    conf.active = false;
    await conf.save();
    return res.json({ message: "finished" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}
