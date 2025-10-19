import Image from "next/image";
import Hero from "@/components/custom/Hero";
import WhySectionLayout from "@/components/custom/WhySection";

export default function Home() {
  return (
    <div>
      <Hero />
      <WhySectionLayout />
    </div>
  );
}
