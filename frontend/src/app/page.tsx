// app/page.js
"use client"; // Enable client-side features
import { useEffect } from "react";
import { useRouter } from "next/navigation"; // Note: Different import for App Router

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/student/home");
  }, []);

  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1>Welcome to Darul Alaqem</h1>
      <p>Redirecting to Student Home...</p>
    </div>
  );
}
