// src/components/stepper.tsx
"use client";

import React from "react";

export default function Stepper({
  step,
  total,
  titles,
}: {
  step: number; // 1-based
  total: number;
  titles?: string[];
}) {
  const progress = Math.round((step / total) * 100);

  return (
    <div className="w-full mb-6">
      {/* progress bar */}
      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step text + optional titles */}
      <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
        <div>
          እስከ: {step} / {total}
        </div>
        <div className="text-right">{titles?.[step - 1] ?? null}</div>
      </div>

      {/* circle indicators */}
      <div className="flex items-center gap-3 justify-center">
        {Array.from({ length: total }).map((_, i) => {
          const index = i + 1;
          const active = index <= step;
          return (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-500 border border-gray-300"
                }`}
              >
                {index}
              </div>
              {i !== total - 1 && (
                <div
                  className={`h-[2px] w-10 ${
                    i < step - 1 ? "bg-blue-600" : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
