"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function PreloaderCurtain() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="daisy-preloader"
          initial={{ y: 0 }}
          exit={{
            y: "-105%",
            transition: { duration: 0.78, ease: [0.77, 0, 0.175, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gingham-lilac overflow-hidden"
        >
          {/* Soft pastel radial glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,126,185,0.22)_0%,rgba(255,246,250,0.94)_65%)]" />

          {/* Floating mini sparkle dots */}
          <motion.div
            animate={{ y: [-8, 8, -8], rotate: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            className="relative z-10 flex flex-col items-center"
          >
            {/* 3D Claymorphic Medallion + Logo */}
            <motion.div
              initial={{ scale: 0.55, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="relative w-32 h-32 rounded-[2.2rem] clay-card p-2.5 flex items-center justify-center mb-6"
            >
              <img
                src="/logo.png"
                alt="Made by Daisy's Love"
                className="w-full h-full object-cover rounded-[1.7rem]"
              />
              {/* Bouncing 3D Pastel Paw Badge */}
              <motion.div
                animate={{ y: [0, -10, 0], scale: [1, 1.12, 1] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.9,
                  ease: "easeInOut",
                }}
                className="absolute -bottom-3 -right-3 w-11 h-11 rounded-2xl clay-btn-pink flex items-center justify-center text-xl shadow-lg"
              >
                🐾
              </motion.div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="font-display text-2xl sm:text-3xl font-bold text-[#6A329F] tracking-tight"
            >
              Made by Daisy&apos;s Love
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.5 }}
              className="text-sm font-semibold text-[#FF7EB9] mt-1 tracking-widest uppercase"
            >
              Pet Accessories &amp; Handmade Gifts
            </motion.p>

            {/* Progress Ribbon */}
            <div className="mt-6 w-52 h-2.5 rounded-full bg-white/80 p-0.5 shadow-inner overflow-hidden border border-[#FF7EB9]/30">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF7EB9] via-[#9D6AD2] to-[#2E86DE]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
