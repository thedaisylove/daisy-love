"use client";

import React from "react";
import { ShoppingBag, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface NavbarProps {
  cartCount: number;
  onOpenBasket: () => void;
}

export function Navbar({ cartCount, onOpenBasket }: NavbarProps) {
  return (
    <header className="sticky top-3 z-40 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <nav className="rounded-full bg-white/80 backdrop-blur-xl border-2 border-white px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 shadow-[0_14px_34px_-10px_rgba(106,50,159,0.18)]">
        {/* Brand Logo */}
        <a href="#hero-stage-trigger" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-[#FF7EB9]/40 shadow-sm bg-[#FFF6FA] shrink-0 group-hover:scale-105 transition-transform">
            <img
              src="/logo.png"
              alt="Made by Daisy's Love Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-base sm:text-lg font-bold text-[#6A329F]">
              Made by Daisy&apos;s Love
            </span>
            <span className="hidden sm:block text-[11px] font-bold text-[#FF7EB9] tracking-wide">
              Pet Accessories &amp; Handmade Gifts
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6 font-display text-sm font-semibold text-[#6A329F]">
          <a href="#tag-studio" className="hover:text-[#FF7EB9] transition-colors inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#FF7EB9]" />
            3D Tag Studio
          </a>
          <a href="#categories-section" className="hover:text-[#FF7EB9] transition-colors">
            12 Collections
          </a>
          <a href="#gift-promise" className="hover:text-[#FF7EB9] transition-colors">
            Gift Boxes
          </a>
        </div>

        {/* Basket Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={onOpenBasket}
          className="clay-btn-pink px-4 sm:px-5 py-2.5 rounded-full font-display font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Basket</span>
          <span className="px-2 py-0.5 rounded-full bg-white text-[#6A329F] text-xs font-extrabold">
            {cartCount}
          </span>
        </motion.button>
      </nav>
    </header>
  );
}
