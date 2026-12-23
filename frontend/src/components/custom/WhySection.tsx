"use client";

import React from "react";
import Counter from "./Counters";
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
      icon: (
        <FaBookOpen className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "ሁሉን አቀፍ ሥርዓተ ትምህርት",
      desc: "የተዋቀረው ፕሮግራማችን የቁርአን ንባብ፣ ታጅዊድ፣ ማስታወስ እና ትርጉም ለሁሉም የትምህርት ደረጃዎች ያካትታል።",
    },
    {
      icon: (
        <FaUsers className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "ልምድ ያላቸው መምህራን",
      desc: "በቁርአን ንባብ እጃዛ ያላቸው እና ሰፊ የማስተማር ልምድ ያላቸው መምህራን ያስተምራሉ።",
    },
    {
      icon: (
        <FaAward className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "እውቅና ያለው ምስክር ወረቀት",
      desc: "ፕሮግራሞቻችንን በተሳካ ሁኔታ ሲያጠናቅቁ በዓለም አቀፍ ደረጃ እውቅና ያለው ምስክር ወረቀት ያገኛሉ።",
    },
    {
      icon: (
        <FaGlobe className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "በአካልና መስመር ላይ",
      desc: "በአካል መማር ወይም በመስመር ላይ ከዓለም ማንኛውም ቦታ መማር ይችላሉ።",
    },
    {
      icon: (
        <FaClock className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "ምቹ የጊዜ ሰሌዳ",
      desc: "ለተማሪዎች ምቹ የሆነ ብዙ የጊዜ ሰሌዳዎች አሉን።",
    },
    {
      icon: (
        <FaHandshake className="text-yellow-500 dark:text-yellow-400 text-5xl mb-4 drop-shadow-md" />
      ),
      title: "ደጋፊ ማህበረሰብ",
      desc: "መንፈሳዊና ትምህርታዊ እድገትዎን የሚደግፍ አስደሳች ማህበረሰብን ይቀላቀሉ።",
    },
    // ...
  ];

  return (
    <section className="relative py-24 px-6 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-extrabold">
            ለምን <span className="text-yellow-500">ዳሩል አርቀም መድረሳ</span> መምረጥ?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((f, i) => (
            <Card
              key={i}
              className="bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl hover:scale-105 transition"
            >
              <CardContent className="p-6 text-center">
                {f.icon}
                <h3 className="text-2xl font-bold text-yellow-500 mt-4 mb-3">
                  {f.title}
                </h3>
                <p className="text-gray-700 dark:text-gray-200">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-24">
          <Counter />
        </div>
      </div>
    </section>
  );
}
