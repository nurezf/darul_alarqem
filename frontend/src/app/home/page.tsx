import Image from "next/image";
import Hero from "@/components/custom/Hero";
import WhySectionLayout from "@/components/custom/WhySection";
import Courses from "@/components/custom/Courses";

export default function Home() {
  return (
    <div>
      <Hero />
      <WhySectionLayout />
      <Courses />
    </div>
  );
}
