"use client";

import React from "react";

const ITEMS = [
  "Handmade With Love",
  "Custom Pet Name Tags",
  "Surprise Gift Boxes",
  "Hand-Painted Paw Portraits",
  "Gingham Bow Collars",
  "Organic Plush Pet Toys",
];

export function MarqueeRibbon({ variant = "lavender" }: { variant?: "lavender" | "blush" }) {
  const styles =
    variant === "lavender"
      ? "bg-[#6A329F] text-white border-y border-[#6A329F]"
      : "bg-white text-[#6A329F] border-y border-[#6A329F]/10";

  const dotColor = variant === "lavender" ? "bg-[#FF7EB9]" : "bg-[#FF7EB9]";

  const content = (
    <div className="flex items-center gap-7 pr-7 py-3 font-display text-xs sm:text-sm font-medium tracking-[0.12em] uppercase whitespace-nowrap">
      {ITEMS.map((text, i) => (
        <React.Fragment key={`${text}-${i}`}>
          <span>{text}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className={`relative z-10 w-full overflow-hidden ${styles}`}>
      <div className="animate-marquee">
        {content}
        {content}
      </div>
    </div>
  );
}
