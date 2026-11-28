"use client";

import React from "react";

export function FloatingBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-[#FF7EB9]/[0.06] blur-3xl" />
      <div className="absolute top-[35%] -right-32 w-[420px] h-[420px] rounded-full bg-[#6A329F]/[0.05] blur-3xl" />
      <div className="absolute -bottom-36 left-[25%] w-[460px] h-[460px] rounded-full bg-[#2E86DE]/[0.04] blur-3xl" />
    </div>
  );
}
