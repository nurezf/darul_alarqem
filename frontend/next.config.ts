import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep development output separate from production build output so running
  // both modes cannot overwrite each other's webpack chunks.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
};

export default nextConfig;
