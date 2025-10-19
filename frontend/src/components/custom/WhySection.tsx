"use client";

import React from "react";
import {
  FaBookOpen,
  FaUsers,
  FaAward,
  FaGlobe,
  FaClock,
  FaHandshake,
} from "react-icons/fa";
import { Card, CardContent } from "@/components/ui/card";

export default function WhySectionLayout() {
  const features = [
    {
      icon: <FaBookOpen className="text-yellow-400 text-4xl mb-4" />,
      title: "ሁሉን አቀፍ ሥርዓተ ትምህርት",
      desc: "የተዋቀረው ፕሮግራማችን የቁርአን ንባብ፣ ታጅዊድ፣ ማስታወስ እና ትርጉም ለሁሉም የትምህርት ደረጃዎች ያካትታል።",
    },
    {
      icon: <FaUsers className="text-yellow-400 text-4xl mb-4" />,
      title: "ልምድ ያላቸው መምህራን",
      desc: "በቁርአን ንባብ እጃዛ ያላቸው እና ሰፊ የማስተማር ልምድ ያላቸው መምህራን ያስተምራሉ።",
    },
    {
      icon: <FaAward className="text-yellow-400 text-4xl mb-4" />,
      title: "እውቅና ያለው ምስክር ወረቀት",
      desc: "ፕሮግራሞቻችንን በተሳካ ሁኔታ ሲያጠናቅቁ በዓለም አቀፍ ደረጃ እውቅና ያለው ምስክር ወረቀት ያገኛሉ።",
    },
    {
      icon: <FaGlobe className="text-yellow-400 text-4xl mb-4" />,
      title: "በአካልና መስመር ላይ",
      desc: "በአካል መማር ወይም በመስመር ላይ ከዓለም ማንኛውም ቦታ መማር ይችላሉ።",
    },
    {
      icon: <FaClock className="text-yellow-400 text-4xl mb-4" />,
      title: "ምቹ የጊዜ ሰሌዳ",
      desc: "ለተማሪዎች ምቹ የሆነ ብዙ የጊዜ ሰሌዳዎች አሉን።",
    },
    {
      icon: <FaHandshake className="text-yellow-400 text-4xl mb-4" />,
      title: "ደጋፊ ማህበረሰብ",
      desc: "መንፈሳዊና ትምህርታዊ እድገትዎን የሚደግፍ አስደሳች ማህበረሰብን ይቀላቀሉ።",
    },
  ];

  return (
    <section className="relative py-20 px-5 bg-amber-50 bg-cover bg-center text-white">
      <div className="absolute inset-0 bg-black/10"></div>

      <div className="relative container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            ለምን <span className="text-yellow-400">ዳሩል አርቀም መድረሳ</span>ን መምረጥ?
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            አካዳሚያችን ልዩ የሆነ የቁርአን ትምህርት በግላዊ እድገት እና መንፈሳዊ እድገት ላይ በማተኮር ያቀርባል።
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="bg-white/10 border-none backdrop-blur-md hover:bg-white/20 transition-all duration-300"
            >
              <CardContent className="p-8 flex flex-col items-center justify-center">
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-2xl font-bold text-yellow-400 mb-2">
                  {feature.title}
                </h3>
                <p className="text-white/90 leading-relaxed text-center">
                  {feature.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
