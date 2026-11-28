"use client";

import React from "react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-12 border-t-2 border-white bg-gradient-to-b from-[#FFF6FA] to-[#F3E7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl clay-card p-1.5 shrink-0">
              <img
                src="/logo.png"
                alt="Made by Daisy's Love"
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#6A329F]">
                Made by Daisy&apos;s Love
              </h3>
              <p className="text-xs font-semibold text-[#5D4378] mt-1">
                Kawaii Luxury Pet Accessories, 3D Name Tags &amp; Keepsake Gift Boxes.
              </p>
            </div>
          </div>

          <div className="text-sm text-[#5D4378] space-y-1 md:text-center">
            <p className="font-display font-bold text-[#6A329F]">
              Crafted in Small Batches with Love 🐾
            </p>
            <p className="text-xs">
              Free luxury gingham gift-wrapping on orders over $65 • COD, Bank Transfer &amp; WhatsApp Ordering
            </p>
          </div>

          <div className="flex md:justify-end gap-3 flex-wrap">
            <a
              href="#tag-studio"
              className="px-4 py-2 rounded-full bg-white text-[#6A329F] text-xs font-bold clay-pill hover:text-[#FF7EB9]"
            >
              3D Name Tag Studio
            </a>
            <a
              href="#categories-section"
              className="px-4 py-2 rounded-full bg-white text-[#6A329F] text-xs font-bold clay-pill hover:text-[#FF7EB9]"
            >
              Browse All 12 Categories
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
