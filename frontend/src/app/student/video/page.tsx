"use client";

import Image from "next/image";
import logo from "../../../../public/logo.png";
import useUserStore from "../../hooks/useUser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";

const Page = () => {
  // @ts-ignore
  const { fullName, setFullName } = useUserStore();
  const [roomId, setRoomId] = useState("");
  const router = useRouter();

  useEffect(() => {
    setFullName("");
  }, []);

  //protect only for admins
  useEffect(() => {
    const adminToken = localStorage.getItem("admin-token");
    if (!adminToken) {
      router.push("/admin-login");
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-6">
      <section className="w-full max-w-md bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 p-8 flex flex-col items-center gap-6">
        {/* Logo */}
        <Image
          src={logo}
          alt="logo"
          width={120}
          height={120}
          className="rounded-full"
        />

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white text-center">
          Welcome to Video Conferencing
        </h1>

        {/* Full Name Input */}
        <div className="w-full">
          <input
            type="text"
            placeholder="Enter full name"
            id="name"
            className="w-full rounded-lg border border-amber-500 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white/60 dark:bg-gray-900 text-gray-900 dark:text-white"
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        {/* Room ID + Join Button */}
        {fullName && fullName.length > 3 && (
          <div className="w-full flex flex-col gap-4">
            <input
              type="text"
              placeholder="Enter room ID"
              id="roomid"
              className="w-full rounded-lg border border-amber-500 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white/60 dark:bg-gray-900 text-gray-900 dark:text-white"
              onChange={(e) => setRoomId(e.target.value)}
            />
            <button
              onClick={() => router.push(`video/room/${roomId}`)}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
              disabled={!roomId}
            >
              Join Room
            </button>
          </div>
        )}

        {/* Create New Room */}
        <div className="w-full text-center">
          <button
            onClick={() => router.push(`video/room/${uuid()}`)}
            className="text-blue-600 hover:text-blue-800 font-semibold underline-offset-2 hover:underline transition"
          >
            Create new room?
          </button>
        </div>
      </section>

      {/* Background Glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
};

export default Page;
