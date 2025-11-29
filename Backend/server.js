import express from "express";
import "dotenv/config";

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
import progressRoutes from "./routes/progress.route.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: "*", // or specific URL like "http://localhost:3000"
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the "uploads" directory
const __dirname = path.resolve();
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  return res.status(200).json({ message: "API is working" });
});

app.use("/api/student", StudentRoute);
app.use("/api/admin", AdminRoute);
app.use("/api/courses", courseRoutes);
app.use("/api/conference", conferenceRoutes);
app.use("/api/progress", progressRoutes);

connectDB()
  .then(() => console.log("Database connected successfully"))
  .catch((error) => console.error("Database connection failed:", error));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
