"use client";

import React from "react";
import { motion } from "framer-motion";

const FLOATERS = [
  { id: 1, type: "heart", x: "7%", y: "14%", size: 28, delay: 0, dur: 7, color: "#FF7EB9" },
  { id: 2, type: "star", x: "88%", y: "12%", size: 24, delay: 1.1, dur: 8, color: "#6A329F" },
  { id: 3, type: "heart", x: "18%", y: "48%", size: 20, delay: 0.6, dur: 9, color: "#2E86DE" },
  { id: 4, type: "star", x: "92%", y: "52%", size: 30, delay: 1.8, dur: 7.5, color: "#FF7EB9" },
  { id: 5, type: "heart", x: "11%", y: "82%", size: 26, delay: 0.4, dur: 8.5, color: "#9D6AD2" },
  { id: 6, type: "star", x: "79%", y: "84%", size: 22, delay: 2.0, dur: 6.8, color: "#2E86DE" },
];

export function FloatingBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Soft bokeh pastel orbs */}
      <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#FF7EB9]/14 blur-3xl" />
      <div className="absolute top-[30%] -right-24 w-[380px] h-[380px] rounded-full bg-[#6A329F]/10 blur-3xl" />
      <div className="absolute bottom-[-120px] left-[28%] w-[460px] h-[460px] rounded-full bg-[#2E86DE]/10 blur-3xl" />

      {/* Gingham Lilac Side Accent Ribbons */}
      <div className="hidden lg:block absolute top-24 left-0 w-10 h-64 bg-gingham-lilac opacity-60 rounded-r-3xl border-r-2 border-y-2 border-white/80" />
      <div className="hidden lg:block absolute top-[55%] right-0 w-10 h-64 bg-gingham-pink opacity-70 rounded-l-3xl border-l-2 border-y-2 border-white/80" />

      {/* Animated Floating Bokeh Hearts & Stars */}
      {FLOATERS.map((item) => (
        <motion.div
          key={item.id}
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [-16, 16, -16],
            rotate: [-8, 10, -8],
            scale: [0.95, 1.08, 0.95],
          }}
          transition={{
            repeat: Infinity,
            duration: item.dur,
            delay: item.delay,
            ease: "easeInOut",
          }}
          className="absolute opacity-35 drop-shadow-[0_6px_12px_rgba(255,126,185,0.28)]"
        >
          {item.type === "heart" ? (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill={item.color}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill={item.color}>
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}
