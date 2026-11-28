"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface ClayButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "pink" | "lavender" | "cream";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}

export function ClayButton({
  variant = "pink",
  size = "md",
  children,
  className = "",
  onClick,
  ...rest
}: ClayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 300, damping: 24, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 300, damping: 24, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * 0.14);
    y.set(offsetY * 0.14);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const variantClasses = {
    pink: "clay-btn-pink",
    lavender: "clay-btn-lavender",
    cream: "clay-btn-cream",
  }[variant];

  const sizeClasses = {
    sm: "px-4 py-2 text-xs rounded-full",
    md: "px-6 py-3 text-sm rounded-full",
    lg: "px-7 py-3.5 text-base rounded-full",
  }[size];

  return (
    <motion.button
      ref={ref}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-2 font-display font-semibold tracking-tight cursor-pointer select-none transition-shadow duration-200 ${variantClasses} ${sizeClasses} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
