"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import API_BASE from "@/lib/api";
import type { Lesson } from "@/lib/learning";

type YTPlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(time: number, allowSeekAhead: boolean): void;
  destroy(): void;
};
type YTApi = {
  Player: new (element: HTMLElement, options: {
    videoId: string;
    events: {
      onReady: (event: { target: YTPlayer }) => void;
      onStateChange: (event: { data: number; target: YTPlayer }) => void;
    };
  }) => YTPlayer;
};
type YTWindow = Window & { YT?: YTApi };
let youtubeReady: Promise<YTApi> | undefined;

function loadYouTube(): Promise<YTApi> {
  if (!youtubeReady) {
    youtubeReady = new Promise<YTApi>((resolve, reject) => {
      const win = window as YTWindow;
      if (win.YT?.Player) return resolve(win.YT);
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
      const started = Date.now();
      const timer = window.setInterval(() => {
        if (win.YT?.Player) {
          window.clearInterval(timer);
          resolve(win.YT);
        } else if (Date.now() - started > 15000) {
          window.clearInterval(timer);
          reject(new Error("YouTube player could not be loaded"));
        }
      }, 100);
    }).catch((error) => {
      youtubeReady = undefined;
      throw error;
    });
  }
  return youtubeReady;
}

function youtubeId(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return parsed.pathname.split("/")[1];
    if (host === "youtube.com") return parsed.searchParams.get("v") || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
  } catch {}
  return null;
}

export default function VideoPlayer({ lesson, courseId, onProgress }: {
  lesson: Lesson;
  courseId: string;
  onProgress: (lessonId: string, completed: boolean, seconds: number, duration: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const youtube = useRef<HTMLDivElement>(null);
  const callback = useRef(onProgress);
  callback.current = onProgress;
  const queue = useRef(Promise.resolve());
  const [error, setError] = useState("");
  const url = lesson.url || "";
  const ytId = youtubeId(url);
  const initial = useRef(lesson.progress?.watchedSeconds || 0);
  const furthest = useRef(initial.current);
  const completed = useRef(!!lesson.progress?.completed);

  useEffect(() => {
    let disposed = false;
    let timer: number | undefined;
    let player: YTPlayer | undefined;
    let hls: { destroy(): void } | undefined;
    const stop = () => { if (timer !== undefined) window.clearInterval(timer); timer = undefined; };
    const send = (seconds: number, duration: number, ended = false) => {
      if (!Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0) return;
      const currentTime = Math.min(duration, Math.max(0, seconds));
      queue.current = queue.current.then(async () => {
        try {
          const res = await axios.post(`${API_BASE}/api/learning/heartbeat`, {
            courseId, lessonId: lesson._id, currentTime, duration, ended,
          }, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
          if (disposed) return;
          setError("");
          if (!completed.current || res.data.completed) {
            completed.current = !!res.data.completed;
            callback.current(lesson._id, completed.current, res.data.watchedSeconds, duration);
          }
        } catch {
          if (!disposed) setError("Progress could not be saved. Playback will retry shortly.");
        }
      });
    };
    if (ytId && youtube.current) {
      const container = youtube.current;
      const element = document.createElement("div");
      container.appendChild(element);
      loadYouTube().then((api) => {
        if (disposed) return;
        player = new api.Player(element, { videoId: ytId, events: {
          onReady: ({ target }) => {
            if (initial.current) target.seekTo(initial.current, true);
          },
          onStateChange: ({ data, target }) => {
            stop();
            const report = () => {
              const current = target.getCurrentTime();
              if (data === 1 && current > furthest.current + 3) {
                target.seekTo(furthest.current, true);
                return;
              }
              if (data === 1) furthest.current = Math.max(furthest.current, current);
              send(furthest.current, target.getDuration(), data === 0);
            };
            if (data === 1) timer = window.setInterval(report, 5000);
            if (data === 0 || data === 2) report();
          },
        } });
      }).catch(() => { if (!disposed) setError("YouTube player could not be loaded."); });
      return () => { disposed = true; stop(); player?.destroy(); container.replaceChildren(); };
    }
    const el = video.current;
    if (!el) return;
    const report = () => send(el.currentTime, el.duration, el.ended);
    const onPlay = () => { stop(); timer = window.setInterval(report, 5000); };
    const onStop = () => { stop(); report(); };
    const onLoaded = () => { if (initial.current > 0 && initial.current < el.duration) el.currentTime = initial.current; };
    const onTime = () => { furthest.current = Math.max(furthest.current, el.currentTime); };
    const onSeeking = () => {
      if (el.currentTime > furthest.current + 2) el.currentTime = furthest.current;
    };
    const onError = () => setError("This video could not be played.");
    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onStop);
    el.addEventListener("ended", onStop);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("seeking", onSeeking);
    el.addEventListener("error", onError);
    if (/\.m3u8(?:\?|$)/i.test(url) && !el.canPlayType("application/vnd.apple.mpegurl")) {
      import("hls.js").then(({ default: Hls }) => {
        if (disposed) return;
        if (!Hls.isSupported()) { onError(); return; }
        const instance = new Hls();
        hls = instance;
        instance.loadSource(url);
        instance.attachMedia(el);
      }).catch(onError);
    } else if (/\.m3u8(?:\?|$)/i.test(url)) {
      el.src = url;
    }
    return () => {
      disposed = true; stop(); hls?.destroy();
      el.removeEventListener("loadedmetadata", onLoaded);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onStop);
      el.removeEventListener("ended", onStop);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("seeking", onSeeking);
      el.removeEventListener("error", onError);
    };
  }, [url, ytId, courseId, lesson._id]);

  return <div className="space-y-2">
    {ytId ? <div ref={youtube} className="aspect-video w-full overflow-hidden [&_iframe]:h-full [&_iframe]:w-full" />
      : <video ref={video} src={/\.m3u8(?:\?|$)/i.test(url) ? undefined : url} controls className="aspect-video w-full rounded bg-black" />}
    {error && <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">{error}</p>}
  </div>;
}
