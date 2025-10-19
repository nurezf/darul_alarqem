"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section
      className="relative h-screen w-[100vw] flex items-center justify-center p-10 text-white"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/34355095/pexels-photo-34355095.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Overlay for better text visibility */}
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 container mx-auto text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-10">
        {/* Left content */}
        <div className="max-w-xl space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            እንኳን ደህና መጡ ወደ{" "}
            <span className="text-yellow-400">ዳሩል አርቀም መድረሳ</span>
          </h1>
          <p className="text-lg text-white/90">
            ዳሩል አርቀም መድረሳ የቁርአን እና ኢስላማዊ ትምህርቶችን በተወላጅ አማርኛ ቋንቋ የሚያቀርብ፣ የታማኝ
            መምህራን እና የመንፈሳዊ መሪነት መምሪያ ያለው አካዳሚ ነው። የእምነት መንገድን በፍቅር እና በአክብሮት
            እንማራለን።
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-full px-8"
              >
                ይመዝገቡ አሁን
              </Button>
            </Link>
            <Link href="/#about">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-yellow-400 hover:bg-white/10 hover:text-white rounded-full px-8"
              >
                ስለ እኛ ይወቁ
              </Button>
            </Link>
          </div>
        </div>

        {/* Right content card (optional) */}
        <Card className="bg-white/10 backdrop-blur-sm border-none shadow-2xl max-w-md hidden md:block">
          <CardContent className="p-6 text-white space-y-2">
            <h3 className="text-2xl font-bold">የመድረሳ አላማ</h3>
            <p className="text-white/90">
              እውቀትን በእምነት ላይ ለመገንባት፣ ኢስላማዊ ማህበርን በመንፈሳዊ እና ትምህርታዊ መንገድ ለመጠናከር።
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
