"use client";

import React from "react";
import CountUp from "react-countup";

const Counter = () => {
  return (
    <div
      className="grid grid-cols-2 md:grid-cols-4 gap-10 text-center py-20 
                 bg-gray-100 dark:bg-gradient-to-r dark:from-gray-900 dark:to-gray-800 
                 relative transition-colors duration-500"
    >
      {/* Background Glow (only in dark mode) */}
      <div
        className="absolute inset-0 -z-10 blur-[120px] opacity-30 
                      bg-gradient-to-r from-yellow-400 to-amber-600 hidden dark:block"
      ></div>

      {/* Counter Items */}
      <div
        className="bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 
                      shadow-xl rounded-3xl p-8 hover:scale-105 transition-all duration-300"
      >
        <h2 className="text-5xl font-extrabold text-yellow-500 dark:text-yellow-400 drop-shadow-md">
          <CountUp end={1200} duration={6} />+
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mt-3">ተማሪዎች</p>
      </div>

      <div
        className="bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 
                      shadow-xl rounded-3xl p-8 hover:scale-105 transition-all duration-300"
      >
        <h2 className="text-5xl font-extrabold text-yellow-500 dark:text-yellow-400 drop-shadow-md">
          <CountUp end={50} duration={6} />+
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mt-3">አስተማሪዎች</p>
      </div>

      <div
        className="bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 
                      shadow-xl rounded-3xl p-8 hover:scale-105 transition-all duration-300"
      >
        <h2 className="text-5xl font-extrabold text-yellow-500 dark:text-yellow-400 drop-shadow-md">
          <CountUp end={10} duration={6} />+
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mt-3">የትምህርት አቅራቢዎች</p>
      </div>

      <div
        className="bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 
                      shadow-xl rounded-3xl p-8 hover:scale-105 transition-all duration-300"
      >
        <h2 className="text-5xl font-extrabold text-yellow-500 dark:text-yellow-400 drop-shadow-md">
          <CountUp end={10} duration={6} />+
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mt-3">የትምህርት አይነቶች</p>
      </div>
    </div>
  );
};

export default Counter;
