import express from "express";
import "dotenv/config";
import mongoose from "mongoose";

console.log("Cloudinary Config:", {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  // don't log api_secret in production
});
import cors from "cors";
import StudentRoute from "./routes/student.route.js";
import AdminRoute from "./routes/admin.route.js";
import { connectDB } from "./db/db.config.js";
import courseRoutes from "./routes/course.routes.js";
import conferenceRoutes from "./routes/conference.routes.js";
import path from "path";
import authUser from "./middleware/login.middleware.js";
import { learningRouter } from "./routes/learning.router.js";
import { createLearningService } from "./services/learning.service.js";
import { learningStore } from "./services/learning.store.js";
import { verifyEtWebhook } from "./controller/payment.controller.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: "*", // or specific URL like "http://localhost:3000"
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  }),
);
// Verify.et signatures are calculated from the exact raw request bytes.
app.post("/api/webhooks/verify-et", express.raw({ type: "application/json", limit: "1mb" }), verifyEtWebhook);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the "uploads" directory
const __dirname = path.resolve();
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  return res.status(databaseReady ? 200 : 503).json({
    message: databaseReady ? "API is working" : "Database unavailable",
    database: databaseReady ? "connected" : "disconnected",
  });
});

// Avoid Mongoose buffering requests while the database is disconnected.
app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  return res.status(503).json({
    message: "Database is temporarily unavailable. Please retry shortly.",
  });
});

app.use("/api/student", StudentRoute);
app.use("/api/admin", AdminRoute);
app.use("/api/courses", courseRoutes);
app.use("/api/conference", conferenceRoutes);
app.use("/api/learning", learningRouter(createLearningService(learningStore), authUser));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

let retryDelay = 1000;
async function connectWithRetry() {
  try {
    await connectDB();
    retryDelay = 1000;
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    const nextDelay = retryDelay;
    retryDelay = Math.min(retryDelay * 2, 30000);
    setTimeout(connectWithRetry, nextDelay);
  }
}

void connectWithRetry();
