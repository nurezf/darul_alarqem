"use client";
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import VideoPlayer from "./VideoPlayer";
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

        // Always unlock the first video by default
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

      if (res.status === 200) {
        router.refresh();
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
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Loading progress...
      </p>
    );

  return (
    <div className="space-y-6">
      {videos.map((v, idx) => {
        const isUnlocked =
          idx === activeIndex || progressMap[idx]?.completed || idx === 0;

        return (
          <div
            key={idx}
            className="rounded-2xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-md p-4 transition hover:shadow-lg"
          >
            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="font-semibold text-gray-900 dark:text-white">
                Video {idx + 1}
              </div>
              <div>
                {progressMap[idx]?.completed ? (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-700">
                    Completed
                  </span>
                ) : isUnlocked ? (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-700">
                    Unlocked
                  </span>
                ) : (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-200 text-gray-600">
                    Locked
                  </span>
                )}
              </div>
            </div>

            {/* Video / Locked message */}
            <div className="mt-4">
              {isUnlocked ? (
                <VideoPlayer
                  src={v}
                  courseId={courseId}
                  videoIndex={idx}
                  userId={userId}
                  token={token}
                  onComplete={handleComplete}
                  autoplay={idx === activeIndex}
                  initialWatchedSeconds={progressMap[idx]?.watchedSeconds ?? 0}
                />
              ) : (
                <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-xl text-center text-sm text-gray-500 dark:text-gray-400">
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
