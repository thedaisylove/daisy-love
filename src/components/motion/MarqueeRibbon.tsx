"use client";

import React from "react";

const ITEMS = [
  "HANDMADE WITH LOVE",
  "CUSTOM PET TAGS",
  "SURPRISE GIFT BOXES",
  "PAW PAINTINGS",
  "GINGHAM BOW COLLARS",
  "PLUSH PET TOYS",
];

export function MarqueeRibbon({ variant = "lavender" }: { variant?: "lavender" | "pink" }) {
  const bg =
    variant === "lavender"
      ? "bg-[#6A329F] text-white"
      : "bg-gradient-to-r from-[#FF7EB9] via-[#F26CB0] to-[#9D6AD2] text-white";

  const content = (
    <div className="flex items-center gap-6 pr-6 py-3.5 font-display text-sm sm:text-base font-semibold tracking-[0.14em] uppercase whitespace-nowrap">
      {ITEMS.map((text, i) => (
        <React.Fragment key={`${text}-${i}`}>
          <span>{text}</span>
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/20 text-xs">
            🐾
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className={`relative z-10 w-full overflow-hidden border-y-2 border-white/60 shadow-sm ${bg}`}>
      <div className="animate-marquee">
        {content}
        {content}
      </div>
    </div>
  );
}
