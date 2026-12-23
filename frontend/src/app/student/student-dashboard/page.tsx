"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";
import API_BASE from "@/lib/api";
import type { LearningOverview } from "@/lib/learning";
import CourseVideos from "@/components/CourseVideos";

const endpoint = `${API_BASE}/api/learning`;
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

export default function DashboardPage() {
  const [data, setData] = useState<LearningOverview | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<"mine" | "available">("mine");

  const load = useCallback(async () => {
    setError("");
    if (!localStorage.getItem("token")) { setError("Please sign in to view your dashboard."); return; }
    try {
      const res = await axios.get<LearningOverview>(`${endpoint}/overview`, { headers: headers() });
      setData(res.data);
    } catch (err) {
      setError(axios.isAxiosError(err) && err.response?.status === 401
        ? "Your session has expired. Please sign in again." : "Could not load your dashboard.");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function enroll(courseId: string) {
    setBusy(courseId);
    try {
      await axios.post(`${endpoint}/enroll`, { courseId }, { headers: headers() });
      await load();
      setTab("mine");
      setSelected(courseId);
      toast.success("Enrollment saved");
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message || "Enrollment failed" : "Enrollment failed");
    } finally { setBusy(null); }
  }
  const updateProgress = useCallback((lessonId: string, completed: boolean, seconds: number, duration: number) => {
    setData((previous) => previous && ({ ...previous, courses: previous.courses.map((course) => ({
      ...course, lessons: course.lessons.map((lesson) => lesson._id !== lessonId ? lesson : ({
        ...lesson, progress: { completed, watchedSeconds: seconds, durationSeconds: duration, lastSeenAt: new Date().toISOString() },
      })),
    })) }));
  }, []);

  if (error) return <section className="space-y-3 p-6"><p role="alert">{error}</p>
    <Link className="underline" href="/login">Sign in</Link> <button onClick={load} className="underline">Retry</button></section>;
  if (!data) return <p className="p-6">Loading dashboard…</p>;
  const mine = data.courses.filter((course) => course.enrolled);
  const total = mine.reduce((n, c) => n + c.lessons.length, 0);
  const done = mine.reduce((n, c) => n + c.lessons.filter((l) => l.progress?.completed).length, 0);
  const recent = mine.filter((c) => c.lessons.some((l) => l.progress?.lastSeenAt))
    .sort((a, b) => Math.max(...b.lessons.map((l) => Date.parse(l.progress?.lastSeenAt || "") || 0))
      - Math.max(...a.lessons.map((l) => Date.parse(l.progress?.lastSeenAt || "") || 0)))[0];
  const visible = data.courses.filter((c) => (tab === "mine" ? c.enrolled : !c.enrolled)
    && `${c.title} ${c.instructor}`.toLowerCase().includes(search.toLowerCase().trim()));
  return <div className="mx-auto max-w-6xl space-y-8">
    <section id="overview" className="space-y-3">
      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Student dashboard</p>
      <h1 className="text-3xl font-bold">Welcome, {data.student.name}</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {[["Enrolled courses", mine.length], ["Lessons completed", `${done} / ${total}`],
          ["Learning progress", `${total ? Math.round(done / total * 100) : 0}%`]].map(([label, value]) =>
          <div key={label} className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold">{value}</p></div>)}
      </div>
      {data.student.status !== "approved" && <div className="rounded-lg border border-amber-500 p-4">
        Account status · {data.student.status}. <Link href="/student/student-dashboard/payment" className="underline">View payment status</Link>
      </div>}
      {recent && data.student.status === "approved" && <button className="rounded-md bg-amber-500 px-4 py-2 text-black"
        onClick={() => { setTab("mine"); setSelected(recent._id); document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" }); }}>
        Continue learning · {recent.title}
      </button>}
    </section>
    <section id="courses" className="space-y-4 scroll-mt-4">
      <h2 className="text-2xl font-bold">Courses</h2>
      <div className="flex flex-wrap gap-2">
        {(["mine", "available"] as const).map((t) => <button key={t} onClick={() => { setTab(t); setSelected(null); }}
          className={`rounded-md border px-4 py-2 ${tab === t ? "bg-amber-500 text-black" : ""}`}>
          {t === "mine" ? "My courses" : "Available courses"}</button>)}
        <input aria-label="Search courses" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)}
          className="min-w-0 rounded-md border bg-background px-3 py-2" />
      </div>
      {!visible.length && <p className="text-muted-foreground">No matching courses. {tab === "mine" &&
        <button className="underline" onClick={() => setTab("available")}>Browse available courses</button>}</p>}
      <div className="grid gap-4">
        {visible.map((course) => {
          const completed = course.lessons.filter((l) => l.progress?.completed).length;
          return <article key={course._id} className="space-y-3 rounded-xl border p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-xl font-semibold">{course.title}</h3>
                <p className="text-sm text-muted-foreground">{course.instructor} · {course.duration} · {course.schedule}</p></div>
              {course.enrolled
                ? <button disabled={data.student.status !== "approved"} className="rounded-md bg-amber-500 px-4 py-2 text-black disabled:opacity-50"
                    onClick={() => setSelected(selected === course._id ? null : course._id)}>
                    {selected === course._id ? "Close lessons" : "Open lessons"}</button>
                : <button disabled={!!busy || data.student.status !== "approved"} className="rounded-md bg-amber-500 px-4 py-2 text-black disabled:opacity-50"
                    onClick={() => enroll(course._id)}>{busy === course._id ? "Enrolling…" : "Enroll"}</button>}
            </div>
            <p className="text-sm">{course.description}</p>
            <p className="text-sm text-muted-foreground">{course.enrolled ? `${completed} of ${course.lessons.length} lessons completed` : `${course.lessons.length} lessons`}</p>
            {selected === course._id && course.enrolled && <CourseVideos key={course._id} course={course} onProgress={updateProgress} />}
          </article>;
        })}
      </div>
    </section>
    <section id="profile" className="rounded-xl border p-5">
      <h2 className="text-xl font-semibold">Profile</h2>
      <p>{data.student.name} · {data.student.type}</p>
      <p className="text-sm text-muted-foreground">Account: {data.student.status} · Payment: {data.student.paymentStatus || "pending"}</p>
      <Link href="/student/student-dashboard/payment" className="text-sm underline">Payment details</Link>
    </section>
  </div>;
}
