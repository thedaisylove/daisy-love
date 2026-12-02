"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
  const headingRef = useRef<HTMLHeadingElement>(null);
  const words = text.split(" ");
  const Tag = as;

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const wordEls = el.querySelectorAll("[data-kinetic-word]");
    if (wordEls.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          delay,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            once: true,
          },
        }
      );
    }, headingRef);

    // Ensure visible immediately if user jumped directly to or past this heading
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      gsap.set(wordEls, { yPercent: 0, opacity: 1 });
    }

    return () => ctx.revert();
  }, [text, delay]);

  return (
    <Tag
      ref={headingRef}
      className={`font-display leading-[1.08] tracking-[-0.02em] ${className}`}
    >
      {words.map((word, idx) => {
        const isHighlighted =
          highlightWord &&
          word.toLowerCase().replace(/[^a-z']/g, "") ===
            highlightWord.toLowerCase().replace(/[^a-z']/g, "");

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-0.5"
          >
            <span
              data-kinetic-word
              className={`inline-block ${isHighlighted ? "text-[#FF7EB9]" : ""}`}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
