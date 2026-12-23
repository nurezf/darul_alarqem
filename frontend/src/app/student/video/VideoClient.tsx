"use client";

import dynamic from "next/dynamic";

const VideoLobby = dynamic(() => import("./VideoLobby"), {
  ssr: false,
  loading: () => <p className="p-8 text-center">Loading video conference…</p>,
});

export default function VideoClient() {
  return <VideoLobby />;
}
