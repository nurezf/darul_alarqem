"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutUsSection() {
  return (
    <section
      id="about"
      className="relative py-24 px-6 
                 bg-gradient-to-b from-gray-50 to-gray-100 text-gray-900 
                 dark:from-gray-900 dark:to-gray-800 dark:text-white transition-colors duration-500"
    >
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold">
            ስለ{" "}
            <span className="text-yellow-500 dark:text-yellow-400 drop-shadow-md">
              ዳሩል አርቀም መድረሳ
            </span>
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mt-4 max-w-2xl mx-auto">
            ዳሩል አርቀም መድረሳ በቁርአን ትምህርትና በእስልምና ትምህርት ላይ የተመሠረተ የትምህርት ማዕከል ነው።
            ተማሪዎችን በመንፈሳዊና በትምህርታዊ እድገት ለማዳበር እንተጋለን።
          </p>
        </div>

        {/* Glass Card Content */}
        <Card
          className="bg-white/70 dark:bg-white/10 backdrop-blur-xl 
             border border-gray-200 dark:border-white/20 shadow-2xl 
             rounded-3xl p-8"
        >
          <CardContent className="space-y-8 text-lg leading-relaxed">
            <p className="text-gray-700 dark:text-gray-300">
              <span className="font-semibold text-yellow-600 dark:text-yellow-400">
                ዳሩል አርቀም መድረሳ
              </span>{" "}
              በቁርአን ትምህርትና በእስልምና ትምህርት ላይ የተመሠረተ የትምህርት ማዕከል ነው። ተማሪዎችን በመንፈሳዊና
              በትምህርታዊ እድገት ለማዳበር እንተጋለን።
            </p>

            <p className="text-gray-700 dark:text-gray-300 border-l-4 border-yellow-400 pl-4 italic">
              በቁርአን ማስታወስ፣ ታጅዊድ፣ ትርጉምና የእስልምና ሳይንስ ባህላዊ ዘዴዎችን ከዘመናዊ የማስተማር አቀራረብ
              ጋር በመዋሃድ ለሁሉም ዕድሜ ያላቸው ተማሪዎች በቁርአን ጋር የሚገናኙበትና እምነታቸውን የሚያጠናክሩበት
              አካባቢ እንፈጥራለን።
            </p>

            <p className="text-gray-700 dark:text-gray-300">
              <span className="font-semibold text-yellow-600 dark:text-yellow-400">
                መምህራን እና ማህበረሰብ
              </span>{" "}
              በልምድ የተሞላ መምህራን በመመሪያ እና በደጋፊ ማህበረሰብ በመርዳት፣ ዳሩል አርቀም መድረሳ ተማሪዎችን
              የቅዱስ እውቀት ተሸካሚዎችና ለማህበረሰብ አስተዋፅኦ የሚያደርጉ ሰዎች እንዲሆኑ ያበረከታል።
            </p>

            <p className="text-gray-700 dark:text-gray-300 text-center font-medium">
              <span className="text-yellow-600 dark:text-yellow-400">ራዕይ፦</span>{" "}
              በእስልምና እሴቶች የተመሠረተ ትውልድ በማቀናበር የእውቀትና የመመሪያ መብራት መሆን ነው።
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Background Glow (dark mode only) */}
      <div
        className="absolute inset-0 -z-10 blur-[120px] opacity-30 
                      bg-gradient-to-r from-yellow-400 to-amber-600 hidden dark:block"
      ></div>
    </section>
  );
}
