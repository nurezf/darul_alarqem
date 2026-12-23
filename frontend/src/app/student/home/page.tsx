"use client";

import Image from "next/image";
import Hero from "@/components/custom/Hero";
import WhySectionLayout from "@/components/custom/WhySection";
import Pricing from "@/components/custom/Pricing";
import Courses from "@/components/custom/Courses";
import QuranOfTheDay from "@/components/custom/QuranOfTheDay";
import AboutUsSection from "@/components/custom/AboutUs";

export default function Home() {
  return (
    <div>
      <Hero />
      {/* <QuranOfTheDay /> */}
      <WhySectionLayout />
      <Pricing />
      <Courses />
      <AboutUsSection />
    </div>
  );
}
