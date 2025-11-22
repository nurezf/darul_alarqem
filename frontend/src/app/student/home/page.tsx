import Image from "next/image";
import Hero from "@/components/custom/Hero";
import WhySectionLayout from "@/components/custom/WhySection";
import Pricing from "@/components/custom/Pricing";
import Courses from "@/components/custom/Courses";

export default function Home() {
  return (
    <div>
      <Hero />
      <WhySectionLayout />
      <Pricing />
      <Courses />
    </div>
  );
}
