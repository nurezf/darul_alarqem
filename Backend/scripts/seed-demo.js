import "dotenv/config";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import Admin from "../models/admin.model.js";
import Student from "../models/student.model.js";
import Course from "../models/course.model.js";
import CourseDescription from "../models/coursedescription.model.js";
import { connectDB } from "../db/db.config.js";

const demoPassword = "DemoStudent!2026";
const demoVideo = "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const image = "https://placehold.co/800x450?text=Demo+Course";

const courseSeed = [
  {
    title: "Quran Memorization (Demo)",
    category: "hifth",
    description: "Sample course data for testing enrollment and lesson progress.",
    instructor: "Ustadh Ahmed (Demo)",
    price: 20,
    duration: "12 weeks",
    schedule: "Mon, Wed · 10:00",
  },
  {
    title: "Nazra Reading (Demo)",
    category: "nazra",
    description: "Sample course data for testing the Nazra program.",
    instructor: "Ustadha Amina (Demo)",
    price: 15,
    duration: "8 weeks",
    schedule: "Tue, Thu · 11:00",
  },
  {
    title: "Tajweed Foundations (Demo)",
    category: "tajweed",
    description: "Sample course data for testing the Tajweed program.",
    instructor: "Ustadh Yusuf (Demo)",
    price: 18,
    duration: "10 weeks",
    schedule: "Sat · 09:00",
  },
  {
    title: "Islamic Studies (Demo)",
    category: "kitab",
    description: "Sample course data for testing the Kitab program.",
    instructor: "Ustadh Bilal (Demo)",
    price: 22,
    duration: "10 weeks",
    schedule: "Sun · 12:00",
  },
];

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo seeding is disabled when NODE_ENV=production");
  }

  await connectDB();
  const createdCourses = [];
  for (const item of courseSeed) {
    let course = await Course.findOne({ title: item.title });
    if (!course) {
      course = await Course.create({
        ...item,
        image,
        videoUrl: [demoVideo, demoVideo],
        lessons: [
          { title: "Demo lesson 1 · playback sample", url: demoVideo },
          { title: "Demo lesson 2 · playback sample", url: demoVideo },
        ],
      });
      createdCourses.push(course);
    }
  }

  const descriptions = [
    { title: "Hifz", description: ["Quran memorization", "Teacher-led sessions"], monthlyPrice: 20, yearlyPrice: 200, duration: "12 weeks" },
    { title: "Nazra", description: ["Quran reading practice", "Beginner-friendly"], monthlyPrice: 15, yearlyPrice: 150, duration: "8 weeks" },
    { title: "Tajweed", description: ["Recitation rules", "Guided practice"], monthlyPrice: 18, yearlyPrice: 180, duration: "10 weeks" },
    { title: "Kitab", description: ["Islamic studies", "Structured reading"], monthlyPrice: 22, yearlyPrice: 220, duration: "10 weeks" },
  ];
  let createdDescriptions = 0;
  for (const item of descriptions) {
    if (!(await CourseDescription.exists({ title: item.title }))) {
      await CourseDescription.create(item);
      createdDescriptions += 1;
    }
  }

  const studentHash = await bcrypt.hash(demoPassword, 10);
  let approved = await Student.findOne({ email: "demo.student@example.test" });
  let approvedStudentAdded = false;
  if (!approved) {
    const hifzCourse = await Course.findOne({ title: courseSeed[0].title });
    approved = await Student.create({
      name: "Demo Student",
      email: "demo.student@example.test",
      password: studentHash,
      phone: "0912345678",
      address: "Demo address",
      age: 18,
      gender: "male",
      type: "hifth",
      status: "approved",
      payment: { status: "verified", amount: hifzCourse.price, category: "hifth", uploadedAt: new Date() },
      enrollments: [{ courseId: hifzCourse._id }],
      progress: [{
        courseId: hifzCourse._id,
        lessonId: hifzCourse.lessons[0]._id,
        videoIndex: 0,
        watchedSeconds: 45,
        durationSeconds: 596,
        completed: false,
        lastSeenAt: new Date(),
      }],
    });
    approvedStudentAdded = true;
  }

  let pending = await Student.findOne({ email: "demo.pending@example.test" });
  let pendingStudentAdded = false;
  if (!pending) {
    pending = await Student.create({
      name: "Pending Demo Student",
      email: "demo.pending@example.test",
      password: studentHash,
      phone: "0912345679",
      address: "Demo address",
      age: 17,
      gender: "female",
      type: "nazra",
      status: "pending",
      payment: { status: "pending", category: "nazra" },
    });
    pendingStudentAdded = true;
  }

  let demoAdminPassword;
  let admin = await Admin.findOne({ username: "demo_admin" });
  if (!admin && !(await Admin.exists({}))) {
    demoAdminPassword = randomBytes(18).toString("base64url");
    admin = await Admin.create({
      username: "demo_admin",
      password: await bcrypt.hash(demoAdminPassword, 10),
    });
  }

  console.log(JSON.stringify({
    message: "Demo data seeding complete",
    coursesAdded: createdCourses.length,
    courseDescriptionsAdded: createdDescriptions,
    approvedStudentAdded,
    pendingStudentAdded,
    adminAdded: !!demoAdminPassword,
    demoStudentLogin: { email: "demo.student@example.test", password: demoPassword },
    pendingStudentLogin: { email: "demo.pending@example.test", password: demoPassword },
    ...(demoAdminPassword ? { demoAdminLogin: { username: "demo_admin", password: demoAdminPassword } } : {}),
  }, null, 2));
}

seed()
  .catch((error) => {
    console.error(`Demo seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
