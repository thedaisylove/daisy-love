"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function PreloaderCurtain() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1450);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="daisy-preloader"
          initial={{ y: 0 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.68, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FFF6FA]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div className="w-28 h-28 rounded-full overflow-hidden luxury-surface p-1 mb-5 bg-white">
              <img
                src="/logo.png"
                alt="Made by Daisy's Love"
                className="w-full h-full object-cover rounded-full"
              />
            </div>

            <p className="font-display text-2xl font-semibold text-[#6A329F] tracking-tight">
              Made by Daisy&apos;s Love
            </p>
            <p className="text-xs font-semibold text-[#6C5782] mt-1 tracking-wide">
              Handcrafted Pet Accessories &amp; Keepsakes
            </p>

            <div className="mt-5 w-44 h-1 rounded-full bg-[#EADCF8] overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#6A329F]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
