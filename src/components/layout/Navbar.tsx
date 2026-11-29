"use client";

import React from "react";
import { Heart, ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenBasket: () => void;
}

export function Navbar({ cartCount, wishlistCount, onOpenBasket }: NavbarProps) {
  return (
    <div className="sticky top-0 z-40">
      {/* Store Announcement Bar */}
      <div className="bg-[#6A329F] text-white text-center py-2 px-4 text-xs font-medium tracking-wide">
        Complimentary luxury gingham gift wrap on orders over $65 • Handcrafted in small batches
      </div>

      {/* Main Storefront Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-[#6A329F]/10">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#hero-stage-trigger" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Made by Daisy's Love"
              className="w-11 h-11 rounded-full object-cover border border-[#FF7EB9]/30 shadow-sm bg-white"
            />
            <div className="leading-tight">
              <span className="block font-display text-base sm:text-lg font-semibold text-[#6A329F]">
                Made by Daisy&apos;s Love
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#6C5782]">
                Pet Accessories &amp; Handmade Gifts
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#29173B]">
            <a href="#collections-overview" className="hover:text-[#6A329F] transition-colors">
              Collections
            </a>
            <a href="#tag-studio" className="hover:text-[#6A329F] transition-colors">
              3D Tag Studio
            </a>
            <a href="#categories-section" className="hover:text-[#6A329F] transition-colors">
              Shop All
            </a>
            <a href="#gift-promise" className="hover:text-[#6A329F] transition-colors">
              Gift Wrapping
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#categories-section"
              aria-label="Saved wishlist items"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-[#6A329F] hover:bg-[#FFF6FA] transition-colors tabular-nums"
            >
              <Heart className="w-4 h-4 stroke-[1.75] text-[#FF7EB9]" />
              <span>{wishlistCount}</span>
            </a>

            <button
              type="button"
              onClick={onOpenBasket}
              className="clay-btn-pink px-4 py-2 rounded-full font-display font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span>Basket</span>
              <span className="px-2 py-0.5 rounded-full bg-white text-[#6A329F] text-xs font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </nav>
      </header>
    </div>
  );
}
