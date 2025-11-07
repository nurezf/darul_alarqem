"use client";
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import VideoPlayer from "./VideoPlayer";
import router from "next/router";
import { useRouter } from "next/navigation";

type Props = {
  videos: string[];
  courseId: string;
  userId: string;
  token: string | null;
};

export default function CourseVideos({
  videos,
  courseId,
  userId,
  token,
}: Props) {
  const [progressMap, setProgressMap] = useState<
    Record<number, { completed: boolean; watchedSeconds?: number }>
  >({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    (async () => {
      if (!token) {
        // no token: nothing to fetch, show UI (unlocked first video)
        setLoading(false);
        return;
      }
      const API_BASE =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      try {
        const res = await axios.get(
          `${API_BASE}/api/progress/course/${courseId}/user/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const map: any = {};
        (res.data || []).forEach(
          (p: any) =>
            (map[p.videoIndex] = {
              completed: p.completed,
              watchedSeconds: p.watchedSeconds,
            })
        );
        setProgressMap(map);

        // 🟢 Always unlock the first video by default
        let idx = 0;
        while (idx < videos.length && map[idx]?.completed) idx++;
        setActiveIndex(idx);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [courseId, userId, token, videos.length]);

  const handlePatchProgress = async (idx: number) => {
    try {
      const API_BASE =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

      const res = await axios.patch(
        `${API_BASE}/api/progress/course/${courseId}/user/${userId}`,
        {
          videoIndex: idx - 1,
          completed: true,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Progress updated:", res.data);
      if (res.status === 200) {
        router.refresh(); // ✅ since you imported router from next/router
        // or better, use window.location.reload();
      } else {
        console.error("Unexpected response:", res.data);
      }
    } catch (err) {
      console.error("Failed to update progress:", err);
    }
  };

  const handleComplete = useCallback(
    (idx: number) => {
      setProgressMap((prev) => ({ ...prev, [idx]: { completed: true } }));
      const next = idx + 1;
      handlePatchProgress(idx);

      if (next < videos.length) setActiveIndex(next);
    },

    [videos.length]
  );

  if (loading)
    return <p className="text-sm text-gray-500">Loading progress...</p>;

  return (
    <div className="space-y-4">
      {videos.map((v, idx) => {
        const isUnlocked =
          idx === activeIndex || progressMap[idx]?.completed || idx === 0; // ✅ ensure first video always unlocked

        return (
          <div key={idx} className="border rounded p-2">
            <div className="flex justify-between items-center">
              <div>Video {idx + 1}</div>
              <div>
                {progressMap[idx]?.completed ? (
                  <span className="text-green-600">Completed</span>
                ) : (
                  <span className="text-orange-600">
                    {isUnlocked ? "Unlocked" : "Locked"}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2">
              {isUnlocked ? (
                <VideoPlayer
                  src={v}
                  courseId={courseId}
                  videoIndex={idx}
                  userId={userId}
                  token={token}
                  onComplete={handleComplete}
                  autoplay={idx === activeIndex} // autoplay the currently active (unlocked) video
                  initialWatchedSeconds={progressMap[idx]?.watchedSeconds ?? 0}
                />
              ) : (
                <div className="p-6 bg-gray-50 rounded text-center text-sm text-gray-500">
                  Complete previous videos to unlock this one.
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
