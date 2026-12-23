"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function HeroSection() {
  const images = [
    "https://images.pexels.com/photos/34355095/pexels-photo-34355095.jpeg",
    "https://images.pexels.com/photos/34496697/pexels-photo-34496697.jpeg",
    "https://images.pexels.com/photos/16150312/pexels-photo-16150312.jpeg",
  ];

  const [currentImage, setCurrentImage] = useState(0);

  // Auto cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 3000); // 10s per image
    return () => clearInterval(interval);
  }, [images.length]);

  // Manual navigation
  const goToPrev = () =>
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  const goToNext = () => setCurrentImage((prev) => (prev + 1) % images.length);

  return (
    <section className="relative h-screen w-full flex items-center justify-center p-10 text-white overflow-hidden">
      {/* Background images with fade */}
      {images.map((img, index) => (
        <div
          key={index}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[4000ms] ease-in-out`}
          style={{
            backgroundImage: `url(${img})`,
            opacity: currentImage === index ? 1 : 0,
          }}
        />
      ))}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Content */}
      <div className="relative z-10 container mx-auto text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="max-w-xl space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            እንኳን ደህና መጡ ወደ{" "}
            <span className="text-yellow-400">ዳሩል አርቀም መድረሳ</span>
          </h1>
          <p className="text-lg text-white/90">
            ዳሩል አርቀም መድረሳ የቁርአን እና ኢስላማዊ ትምህርቶችን በተወላጅ አማርኛ ቋንቋ የሚያቀርብ፣ የታማኝ
            መምህራን እና የመንፈሳዊ መሪነት መምሪያ ያለው አካዳሚ ነው።
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <Link href="/student/register">
              <Button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-full px-8">
                ይመዝገቡ አሁን
              </Button>
            </Link>
            <Link href="/student/home#about">
              <Button
                variant="outline"
                className="border-white text-yellow-400 hover:bg-white/10 hover:text-white rounded-full px-8"
              >
                ስለ እኛ ይወቁ
              </Button>
            </Link>
          </div>
        </div>

        <Card className="bg-white/10 backdrop-blur-sm border-none shadow-2xl max-w-md hidden md:block">
          <CardContent className="p-6 text-white space-y-2">
            <h3 className="text-2xl font-bold">የመድረሳ አላማ</h3>
            <p className="text-white/90">
              እውቀትን በእምነት ላይ ለመገንባት፣ ኢስላማዊ ማህበርን በመንፈሳዊ እና ትምህርታዊ መንገድ ለመጠናከር።
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation arrows */}
      <button
        onClick={goToPrev}
        className="absolute left-6 top-1/2 -translate-y-1/2 text-white bg-black/40 hover:bg-black/60 rounded-full p-3"
      >
        <FaChevronLeft />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-6 top-1/2 -translate-y-1/2 text-white bg-black/40 hover:bg-black/60 rounded-full p-3"
      >
        <FaChevronRight />
      </button>

      {/* Navigation dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImage(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              currentImage === index
                ? "bg-yellow-400 scale-125"
                : "bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
