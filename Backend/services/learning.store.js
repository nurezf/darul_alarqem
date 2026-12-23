import Student from "../models/student.model.js";
import Course from "../models/course.model.js";

export const learningStore = {
  getStudent: (id) => Student.findById(id).lean(),
  getCourse: (id) => Course.findById(id).lean(),
  listCourses: (category) => Course.find({
    category: category === "hifth" ? { $in: ["hith", "hifth"] } : category,
  }).lean(),
  async enroll(id, courseId) {
    await Student.updateOne(
      { _id: id, "enrollments.courseId": { $ne: courseId } },
      { $push: { enrollments: { courseId, enrolledAt: new Date() } } }
    );
  },
  async saveProgress(id, progress) {
    const { courseId, lessonId, videoIndex, watchedSeconds, durationSeconds, completed, lastSeenAt } = progress;
    // Attach stable IDs to previously recorded index-based progress.
    await Student.updateOne({ _id: id }, {
      $set: { "progress.$[p].lessonId": lessonId },
    }, { arrayFilters: [{ "p.courseId": courseId, "p.videoIndex": videoIndex, "p.lessonId": null }] });
    const match = { courseId, lessonId };
    const update = {
      $max: { "progress.$.watchedSeconds": watchedSeconds },
      $set: { "progress.$.durationSeconds": durationSeconds, "progress.$.lastSeenAt": lastSeenAt,
        ...(completed ? { "progress.$.completed": true } : {}) },
    };
    let student = await Student.findOneAndUpdate(
      { _id: id, progress: { $elemMatch: match } }, update, { new: true }
    ).lean();
    if (!student) {
      student = await Student.findOneAndUpdate(
        { _id: id, progress: { $not: { $elemMatch: match } } },
        { $push: { progress } }, { new: true }
      ).lean();
      if (!student) {
        student = await Student.findOneAndUpdate(
          { _id: id, progress: { $elemMatch: match } }, update, { new: true }
        ).lean();
      }
    }
    return student?.progress.find((p) => String(p.courseId) === String(courseId) && String(p.lessonId) === String(lessonId)) || progress;
  },
};
