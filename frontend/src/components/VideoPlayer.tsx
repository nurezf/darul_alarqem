// components/VideoPlayer.tsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import API_BASE from "../lib/api";

type Props = {
  src: string; // direct MP4/HLS URL
  courseId: string;
  videoIndex: number;
  userId: string;
  token: string | null;
  onComplete?: (videoIndex: number) => void;
  allowReplay?: boolean; // if true, allow replaying completed videos
  autoplay?: boolean;
  initialWatchedSeconds?: number;
};

export default function VideoPlayer({
  src,
  courseId,
  videoIndex,
  userId,
  token,
  onComplete,
  autoplay = false,
  initialWatchedSeconds = 0,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heartbeatRef = useRef<number | null>(null);
  const [furthest, setFurthest] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [sourceDiagnostics, setSourceDiagnostics] = useState<string | null>(
    null
  );
  const ytPlayerRef = useRef<any>(null);
  const ytHeartbeatRef = useRef<number | null>(null);

  // Load the YouTube IFrame Player API and handle video completion
  useEffect(() => {
    const youtubeEmbedUrl = getYouTubeEmbedUrl(src);
    if (!youtubeEmbedUrl) return;

    const tag = document.createElement("script");
    if (
      !document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      )
    ) {
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }

    const stopYTHeartbeat = () => {
      if (ytHeartbeatRef.current) {
        window.clearInterval(ytHeartbeatRef.current);
        ytHeartbeatRef.current = null;
      }
    };

    const startYTHeartbeat = () => {
      stopYTHeartbeat();
      ytHeartbeatRef.current = window.setInterval(() => {
        const player = ytPlayerRef.current;
        if (player && typeof player.getCurrentTime === "function") {
          const currentTime = Math.floor(player.getCurrentTime());
          setFurthest((prev) => Math.max(prev, currentTime));
          sendHeartbeat(false).catch(console.error);
        }
      }, HEARTBEAT_INTERVAL_MS);
    };

    const onPlayerStateChange = (event: any) => {
      const player = ytPlayerRef.current;
      if (event.data === (window as any).YT.PlayerState.PLAYING) {
        setDuration(Math.floor(player.getDuration() || 0));
        startYTHeartbeat();
      } else if (event.data === (window as any).YT.PlayerState.PAUSED) {
        stopYTHeartbeat();
        sendHeartbeat(false).catch(console.error);
      } else if (event.data === (window as any).YT.PlayerState.ENDED) {
        stopYTHeartbeat();
        // Pass the final duration and time directly to ensure accuracy
        const finalTime = Math.floor(player.getCurrentTime() || 0);
        const finalDuration = Math.floor(player.getDuration() || 0);
        setFurthest(finalTime);
        sendHeartbeat(true, finalTime, finalDuration).catch(console.error);
        setIsCompleted(true);
        onComplete?.(videoIndex);
      }
    };

    (window as any).onYouTubeIframeAPIReady = () => {
      ytPlayerRef.current = new (window as any).YT.Player(
        `yt-player-${videoIndex}`,
        {
          events: {
            onStateChange: onPlayerStateChange,
          },
        }
      );
    };

    if ((window as any).YT && (window as any).YT.Player) {
      (window as any).onYouTubeIframeAPIReady();
    }

    return () => {
      ytPlayerRef.current?.destroy();
      stopYTHeartbeat();
    };
  }, [src, onComplete, videoIndex]);

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?#]+)/
    );
    if (!match) return null;

    const embedUrl = new URL(`https://www.youtube.com/embed/${match[1]}`);
    embedUrl.searchParams.set("enablejsapi", "1");
    if (typeof window !== "undefined") {
      embedUrl.searchParams.set("origin", window.location.origin);
    }
    return embedUrl.toString();
  };

  const HEARTBEAT_INTERVAL_MS = 3000;
  const SEEK_BUFFER = 2;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onLoaded = () => {
      const dur = Math.floor(v.duration || 0);
      setDuration(dur);
      // restore previous watched position if available
      try {
        const t = Math.floor(initialWatchedSeconds || 0);
        if (t > 0 && t < dur) {
          v.currentTime = t;
          setFurthest((prev) => Math.max(prev, t));
        }
      } catch (err) {
        // ignore
      }
    };
    const onError = (ev: any) => {
      console.error("video element error", ev);
      // Try to surface the underlying MediaError if available
      try {
        const me = (v as any).error as MediaError | null;
        if (me) {
          const codeMap: Record<number, string> = {
            1: "MEDIA_ERR_ABORTED",
            2: "MEDIA_ERR_NETWORK",
            3: "MEDIA_ERR_DECODE",
            4: "MEDIA_ERR_SRC_NOT_SUPPORTED",
          };
          const msg = `MediaError code=${me.code} (${
            codeMap[me.code] || "unknown"
          })`;
          setSourceDiagnostics((s) => (s ? s + "\n" + msg : msg));
        }
      } catch (err) {
        console.debug("error reading MediaError", err);
      }

      setSourceError(
        "This video cannot be played by the browser. It may be an unsupported format or blocked by CORS.\nUse 'Test source' to probe the URL and check response headers."
      );

      // Run the probe automatically to gather more diagnostics
      checkSource().catch(() => {});
    };
    const onTime = () =>
      setFurthest((prev) => Math.max(prev, Math.floor(v.currentTime)));
    const onSeeking = () => {
      const allow = furthest + SEEK_BUFFER;
      if (v.currentTime > allow) v.currentTime = allow;
    };
    const onEnded = () => {
      sendHeartbeat(true).catch(console.error);
    };

    v.addEventListener("loadedmetadata", onLoaded);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("seeking", onSeeking);
    v.addEventListener("ended", onEnded);
    v.addEventListener("error", onError as any);

    return () => {
      v.removeEventListener("loadedmetadata", onLoaded);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("seeking", onSeeking);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("error", onError as any);
    };
  }, [furthest, initialWatchedSeconds]);

  // Reset component state when the video source changes
  useEffect(() => {
    setIsCompleted(false);
    setFurthest(initialWatchedSeconds ?? 0);
    setDuration(0);
    setSourceError(null);
  }, [src, courseId, videoIndex, initialWatchedSeconds]);

  // Diagnostic helper: attempt to fetch the src with HEAD then GET to expose status and content-type
  async function checkSource() {
    setSourceDiagnostics(null);
    let diagnostics = "";
    if (!src) {
      setSourceDiagnostics("No source URL provided");
      return;
    }
    try {
      // First try HEAD to avoid downloading the whole file
      diagnostics += `Probing with HEAD request...\n`;
      const head = await fetch(src, { method: "HEAD", mode: "cors" });
      diagnostics += `HEAD status: ${head.status} ${head.statusText}\n`;
      diagnostics += `Content-Type: ${head.headers.get("content-type")}\n`;
      diagnostics += `CORS Headers Present: ${
        head.headers.has("access-control-allow-origin") ? "Yes" : "No"
      }\n`;
      setSourceDiagnostics(diagnostics);
      return;
    } catch (errHead: any) {
      // HEAD may be blocked by CORS or server; try GET
      diagnostics += `HEAD request failed: ${errHead?.message}. Probing with GET request...\n`;
      try {
        const get = await fetch(src, { method: "GET", mode: "cors" });
        diagnostics += `GET status: ${get.status} ${get.statusText}\n`;
        diagnostics += `Content-Type: ${get.headers.get("content-type")}\n`;
        diagnostics += `CORS Headers Present: ${
          get.headers.has("access-control-allow-origin") ? "Yes" : "No"
        }\n`;
        setSourceDiagnostics(diagnostics);
        return;
      } catch (errGet: any) {
        console.error("source probe failed", errHead, errGet);
        diagnostics += `GET request failed: ${errGet?.message}\n\nThis suggests a network issue or a strict CORS policy that blocks all cross-origin requests.`;
        setSourceDiagnostics(diagnostics);
        return;
      }
    }
  }

  // Attempt to autoplay when this component is mounted if requested.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    // Immediately send a heartbeat to create or update the doc (currentTime 0)
    // so the backend knows this user started the video even if play() is blocked.
    if (autoplay && token) {
      // set muted to improve autoplay success in browsers
      v.muted = true;
      v.playsInline = true;
      // try to start playback; browsers may block autoplay without user gesture
      v.play()
        .then(() => {
          // started successfully
        })
        .catch((err) => {
          // Autoplay blocked by browser policy
          console.debug("Autoplay blocked:", err?.message || err);
          setAutoplayBlocked(true);
        });

      // send an initial heartbeat to create record
      sendHeartbeat(false).catch(() => {});
    }
  }, [autoplay, token]);

  // if the src is HLS (.m3u8) attempt to load hls.js dynamically when native HLS unsupported
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;

    const isHls = /\.m3u8(\?|$)/i.test(src);
    const canPlayNativeHls = v.canPlayType("application/vnd.apple.mpegURL");

    if (isHls && canPlayNativeHls === "") {
      // try dynamic import of hls.js
      import("hls.js")
        .then((mod) => {
          const Hls = (mod as any).default || (mod as any);
          if (Hls && Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(src);
            hls.attachMedia(v);
            hls.on(Hls.Events.ERROR, function (event: any, data: any) {
              console.error("hls error", event, data);
              setSourceError("Playback error while using HLS.js");
            });
          } else {
            setSourceError(
              "HLS is not supported in this browser and hls.js is unavailable."
            );
          }
        })
        .catch((err) => {
          console.debug("hls.js not available:", err?.message || err);
          setSourceError(
            "This HLS stream requires hls.js. Install it or use an MP4 source."
          );
        });
    }
  }, [src]);

  // If autoplay was blocked, show a small overlay trigger to let user start playback
  function onUserStart() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.play().catch((err) => console.error(err));
    setAutoplayBlocked(false);
  }

  async function sendHeartbeat(
    ended = false,
    overrideCurrentTime?: number,
    overrideDuration?: number
  ) {
    if (!token) return;
    // use centralized API_BASE from src/lib/api.ts
    try {
      const res = await axios.post(
        `${API_BASE}/api/progress/heartbeat`,
        {
          courseId,
          videoIndex,
          currentTime:
            overrideCurrentTime !== undefined
              ? overrideCurrentTime
              : Math.floor(furthest),
          duration:
            overrideDuration !== undefined ? overrideDuration : duration,
          ended,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.completed) {
        setIsCompleted(true);
        onComplete?.(videoIndex);
      }
    } catch (err) {
      console.error("heartbeat failed", err);
    }
  }

  // Effect to call onComplete when the video is marked as completed.
  useEffect(() => {
    if (isCompleted) {
      onComplete?.(videoIndex);
    }
  }, [isCompleted, onComplete]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const startHB = () => {
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
      heartbeatRef.current = window.setInterval(
        () => sendHeartbeat(false),
        HEARTBEAT_INTERVAL_MS
      );
    };
    const stopHB = () => {
      if (heartbeatRef.current) {
        window.clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };
    const onPlay = () => {
      if (document.visibilityState === "visible") startHB();
    };
    const onPause = () => {
      stopHB();
      sendHeartbeat(false).catch(() => {});
    };
    const onVisibility = () => {
      if (document.visibilityState !== "visible") {
        v.pause();
        stopHB();
      }
    };

    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", onVisibility);
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
    };
  }, [furthest, duration]);

  // when component mounts we could optionally restore saved currentTime (if you fetch it earlier)
  return (
    <div>
      {getYouTubeEmbedUrl(src) ? (
        <div>
          <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
            <iframe
              id={`yt-player-${videoIndex}`}
              className="absolute top-0 left-0 w-full h-full rounded-md"
              src={getYouTubeEmbedUrl(src)!}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube video player"
            ></iframe>
          </div>
          <div className="mt-2 text-sm">
            Progress: {furthest}s / {duration || "?"}s{" "}
            {isCompleted ? "✅ Completed" : ""}
          </div>
        </div>
      ) : (
        // Original Video Player for direct MP4/HLS links
        <>
          <div className="relative">
            <video
              ref={videoRef}
              src={src}
              controls
              className="w-full aspect-video rounded bg-black"
            />
            {autoplayBlocked && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  className="px-4 py-2 bg-sky-600 text-white rounded"
                  onClick={onUserStart}
                >
                  Tap to play with sound
                </button>
              </div>
            )}
          </div>
          <div className="mt-2 text-sm">
            Progress: {furthest}s / {duration || "?"}s{" "}
            {isCompleted ? "✅ Completed" : ""}
          </div>

          {sourceError && (
            <div className="mt-3 p-3 border rounded bg-yellow-50 text-sm">
              <div className="font-semibold text-sm mb-2">Playback problem</div>
              <div className="mb-2">{sourceError}</div>
              <div className="flex gap-2">
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-sky-600"
                >
                  Open source
                </a>
                <button
                  className="px-2 py-1 bg-gray-100 rounded"
                  onClick={() => checkSource()}
                >
                  Test source
                </button>
              </div>
              {sourceDiagnostics && (
                <pre className="mt-2 text-xs whitespace-pre-wrap">
                  {sourceDiagnostics}
                </pre>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
