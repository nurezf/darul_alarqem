import { courseLessons, normalizeCategory } from "../utils/lessons.js";

export class LearningError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const same = (a, b) => String(a) === String(b);

export function createLearningService(store) {
  async function studentFor(id) {
    const student = await store.getStudent(id);
    if (!student) throw new LearningError(404, "Student not found");
    return student;
  }
  async function courseFor(id) {
    if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
      throw new LearningError(400, "Invalid course ID");
    const course = await store.getCourse(id);
    if (!course) throw new LearningError(404, "Course not found");
    return course;
  }
  function requireEnrollment(student, courseId) {
    if (!student.enrollments?.some((e) => same(e.courseId, courseId)))
      throw new LearningError(403, "Enroll in this course first");
  }
  return {
    async overview(id) {
      const student = await studentFor(id);
      const courses = await store.listCourses(normalizeCategory(student.type));
      const enrolled = new Set((student.enrollments || []).map((e) => String(e.courseId)));
      return {
        student: { name: student.name, status: student.status, type: student.type, paymentStatus: student.payment?.status },
        courses: courses.map((course) => {
          const lessons = courseLessons(course);
          const progress = (student.progress || []).filter((p) => same(p.courseId, course._id));
          return {
            _id: course._id, title: course.title, description: course.description,
            instructor: course.instructor, duration: course.duration, schedule: course.schedule,
            image: course.image, price: course.price, category: normalizeCategory(course.category),
            enrolled: enrolled.has(String(course._id)),
            lessons: lessons.map((lesson, index) => {
              const p = progress.find((entry) => entry.lessonId
                ? same(entry.lessonId, lesson._id) : entry.videoIndex === index);
              return {
                _id: lesson._id, title: lesson.title,
                ...(enrolled.has(String(course._id)) && student.status === "approved" ? { url: lesson.url } : {}),
                progress: p ? { watchedSeconds: p.watchedSeconds || 0, durationSeconds: p.durationSeconds || 0,
                  completed: !!p.completed, lastSeenAt: p.lastSeenAt } : null,
              };
            }),
          };
        }),
      };
    },
    async enroll(id, courseId) {
      const [student, course] = await Promise.all([studentFor(id), courseFor(courseId)]);
      if (student.status !== "approved") throw new LearningError(403, "Account approval is required");
      if (normalizeCategory(student.type) !== normalizeCategory(course.category))
        throw new LearningError(400, "Course does not match your program");
      await store.enroll(id, courseId);
      return { enrolled: true, courseId };
    },
    async heartbeat(id, body) {
      const { courseId, lessonId, currentTime, duration, ended } = body;
      if (typeof lessonId !== "string" || !/^[a-f\d]{24}$/i.test(lessonId) ||
          !Number.isFinite(currentTime) || currentTime < 0 ||
          !Number.isFinite(duration) || duration <= 0 || currentTime > duration + 1)
        throw new LearningError(400, "Invalid lesson progress");
      const [student, course] = await Promise.all([studentFor(id), courseFor(courseId)]);
      requireEnrollment(student, courseId);
      if (student.status !== "approved") throw new LearningError(403, "Account approval is required");
      const lessons = courseLessons(course);
      const index = lessons.findIndex((lesson) => same(lesson._id, lessonId));
      if (index < 0) throw new LearningError(404, "Lesson not found");
      const durationSeconds = Math.max(1, Math.floor(duration));
      const watchedSeconds = Math.min(durationSeconds, Math.floor(currentTime));
      const completed = watchedSeconds >= Math.ceil(durationSeconds * 0.95);
      const result = await store.saveProgress(id, { courseId, lessonId, videoIndex: index,
        watchedSeconds, durationSeconds, completed, lastSeenAt: new Date() });
      return { completed: !!result.completed, watchedSeconds: result.watchedSeconds };
    },
  };
}
