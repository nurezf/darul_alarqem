import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createLearningService } from "../services/learning.service.js";
import { learningRouter } from "../routes/learning.router.js";
import { courseLessons, legacyLessonId, reconcileLessons } from "../utils/lessons.js";

const courseId = "0123456789abcdef01234567";
const studentId = "abcdef0123456789abcdef01";

function memoryStore() {
  const student = { _id: studentId, name: "Test student", type: "hifth", status: "approved", enrollments: [], progress: [] };
  const course = { _id: courseId, title: "Quran", category: "hith", videoUrl: ["one.mp4", "two.mp4"] };
  return {
    student, course,
    getStudent: async (id) => id === studentId ? student : null,
    getCourse: async (id) => id === courseId ? course : null,
    listCourses: async () => [course],
    async enroll(id, cid) {
      if (!student.enrollments.some((e) => e.courseId === cid)) student.enrollments.push({ courseId: cid });
    },
    async saveProgress(id, p) {
      let entry = student.progress.find((e) => e.courseId === p.courseId && e.lessonId === p.lessonId);
      if (!entry) { entry = { ...p }; student.progress.push(entry); }
      else {
        entry.watchedSeconds = Math.max(entry.watchedSeconds, p.watchedSeconds);
        entry.completed ||= p.completed;
        entry.lastSeenAt = p.lastSeenAt;
      }
      return entry;
    },
  };
}

async function withApi(run) {
  const store = memoryStore();
  const app = express();
  app.use(express.json());
  app.use("/api/learning", learningRouter(createLearningService(store), (req, res, next) => {
    req.user = { id: studentId };
    next();
  }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/learning`;
  const post = (path, body) => fetch(base + path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  try { await run({ store, get: () => fetch(base + "/overview"), post }); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test("enrollment persists and repeated requests are idempotent", async () => {
  await withApi(async ({ store, get, post }) => {
    let overview = await (await get()).json();
    assert.equal(overview.courses[0].enrolled, false);
    assert.equal(overview.courses[0].lessons[0].url, undefined);
    assert.equal((await post("/enroll", { courseId })).status, 200);
    assert.equal((await post("/enroll", { courseId })).status, 200);
    assert.equal(store.student.enrollments.length, 1);
    overview = await (await get()).json();
    assert.equal(overview.courses[0].enrolled, true);
    assert.equal(overview.courses[0].lessons[0].url, "one.mp4");
  });
});

test("approval and program matching are required for enrollment", async () => {
  await withApi(async ({ store, post }) => {
    store.student.status = "pending";
    assert.equal((await post("/enroll", { courseId })).status, 403);
    store.student.status = "approved";
    store.student.type = "nazra";
    assert.equal((await post("/enroll", { courseId })).status, 400);
    assert.equal(store.student.enrollments.length, 0);
  });
});

test("progress requires enrollment and persists completion without regression", async () => {
  await withApi(async ({ get, post }) => {
    const lessonId = legacyLessonId(courseId, 0);
    const heartbeat = { courseId, lessonId, currentTime: 96, duration: 100 };
    assert.equal((await post("/heartbeat", heartbeat)).status, 403);
    await post("/enroll", { courseId });
    assert.equal((await post("/heartbeat", { ...heartbeat, lessonId: "bad" })).status, 400);
    assert.equal((await (await post("/heartbeat", heartbeat)).json()).completed, true);
    const earlier = await (await post("/heartbeat", { ...heartbeat, currentTime: 10 })).json();
    assert.equal(earlier.watchedSeconds, 96);
    assert.equal(earlier.completed, true);
    const overview = await (await get()).json();
    assert.equal(overview.courses[0].lessons[0].progress.completed, true);
  });
});

test("lesson IDs survive reordering and legacy IDs are deterministic", () => {
  const lessons = courseLessons({ _id: courseId, videoUrl: ["one", "two"] });
  assert.equal(lessons[0]._id, legacyLessonId(courseId, 0));
  const reordered = reconcileLessons(courseId, lessons, ["two", "one", "three"]);
  assert.equal(String(reordered[0]._id), String(lessons[1]._id));
  assert.equal(String(reordered[1]._id), String(lessons[0]._id));
  assert.notEqual(String(reordered[2]._id), String(lessons[0]._id));
});
