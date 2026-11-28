"use client";

import React from "react";
import { motion } from "framer-motion";

interface KineticHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  highlightWord?: string;
  delay?: number;
}

export function KineticHeading({
  text,
  as = "h2",
  className = "",
  highlightWord,
  delay = 0,
}: KineticHeadingProps) {
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag className={`font-display leading-[1.1] ${className}`}>
      {words.map((word, idx) => {
        const isHighlighted =
          highlightWord &&
          word.toLowerCase().replace(/[^a-z']/g, "") ===
            highlightWord.toLowerCase().replace(/[^a-z']/g, "");

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom mr-[0.28em] pb-1"
          >
            <motion.span
              className={`inline-block ${
                isHighlighted
                  ? "text-[#FF7EB9] drop-shadow-[0_3px_0_rgba(106,50,159,0.16)]"
                  : ""
              }`}
              initial={{ y: "110%", opacity: 0, rotate: 2 }}
              whileInView={{ y: "0%", opacity: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.62,
                delay: delay + idx * 0.055,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
