"use client";

import { useState } from "react";
import type { LearningCourse } from "@/lib/learning";
import VideoPlayer from "./VideoPlayer";

export default function CourseVideos({ course, onProgress }: {
  course: LearningCourse;
  onProgress: (lessonId: string, completed: boolean, seconds: number, duration: number) => void;
}) {
  const firstIncomplete = course.lessons.findIndex((lesson) => !lesson.progress?.completed);
  const [selected, setSelected] = useState(Math.max(0, firstIncomplete));
  const lesson = course.lessons[selected];
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2" aria-label="Lessons">
      {course.lessons.map((item, index) => {
        const unlocked = index === 0 || course.lessons.slice(0, index).every((l) => l.progress?.completed);
        return <button key={item._id} disabled={!unlocked} onClick={() => setSelected(index)}
          className={`rounded-md border px-3 py-2 text-sm disabled:opacity-40 ${selected === index ? "bg-amber-500 text-black" : ""}`}>
          {item.title} {item.progress?.completed ? "✓" : ""}
        </button>;
      })}
    </div>
    {lesson?.url && <>
      <VideoPlayer key={lesson._id} lesson={lesson} courseId={course._id}
        onProgress={(id, completed, seconds, duration) => {
          onProgress(id, completed, seconds, duration);
        }} />
      {lesson.progress?.completed && selected + 1 < course.lessons.length &&
        <button className="rounded-md bg-amber-500 px-4 py-2 text-black" onClick={() => setSelected(selected + 1)}>Next lesson</button>}
    </>}
    {!lesson && <p>No lessons have been added yet.</p>}
  </div>;
}
