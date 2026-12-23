import { createHash } from "node:crypto";
import { Types } from "mongoose";

// Existing videos get the same IDs on every read until they are saved.
export function legacyLessonId(courseId, index) {
  return createHash("sha256").update(`${courseId}:${index}`).digest("hex").slice(0, 24);
}

export function courseLessons(course) {
  if (Array.isArray(course.lessons) && course.lessons.length) return course.lessons;
  return (course.videoUrl || []).map((url, index) => ({
    _id: legacyLessonId(course._id, index), title: `Lesson ${index + 1}`, url,
  }));
}

// Preserve IDs when an administrator reorders existing video URLs.
export function reconcileLessons(courseId, previous, urls) {
  const remaining = [...previous];
  return urls.map((url, index) => {
    const match = remaining.findIndex((lesson) => lesson.url === url);
    const old = match < 0 ? null : remaining.splice(match, 1)[0];
    return {
      _id: old?._id || new Types.ObjectId(),
      title: old?.title || `Lesson ${index + 1}`,
      url,
    };
  });
}

export function normalizeCategory(value) {
  return value === "hith" ? "hifth" : value;
}
