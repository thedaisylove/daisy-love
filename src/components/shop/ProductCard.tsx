"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Check, Heart, Plus, Sparkles } from "lucide-react";
import { Product } from "@/types/shop";
import { ProductArt } from "./ProductArt";

interface ProductCardProps {
  product: Product;
  categoryLabel: string;
  onAddToBasket: (product: Product, petNameNote: string) => void;
}

export function ProductCard({
  product,
  categoryLabel,
  onAddToBasket,
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [petNameNote, setPetNameNote] = useState("");
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [9, -9]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleAdd = () => {
    onAddToBasket(product, petNameNote.trim());
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative h-full flex flex-col rounded-[2rem] clay-card p-4 sm:p-5 overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_48px_-12px_rgba(106,50,159,0.24)]"
      >
        {/* Glossy Sheen Sweep on Hover */}
        <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-20deg] z-20" />

        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
          {product.badge ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EADCF8] text-[#6A329F] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#FF7EB9]" />
              {product.badge}
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#FFF0F7] text-[#FF7EB9] text-[11px] font-extrabold uppercase tracking-wider">
              Handmade
            </span>
          )}

          <button
            type="button"
            aria-label="Favorite item"
            onClick={() => setLiked((prev) => !prev)}
            className="w-8 h-8 rounded-full bg-white/90 border border-[#FF7EB9]/25 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                liked ? "fill-[#FF7EB9] text-[#FF7EB9]" : "text-[#6A329F]/60"
              }`}
            />
          </button>
        </div>

        {/* Studio Pastel Clay Art Preview */}
        <div className="relative" style={{ transform: "translateZ(18px)" }}>
          <ProductArt
            motif={product.motif}
            palette={product.palette}
            petNamePreview={petNameNote.trim() ? petNameNote.trim().slice(0, 8).toUpperCase() : undefined}
          />
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-bold text-[#2E86DE] shadow-sm">
            {product.petFor === "dog"
              ? "🐶 For Dogs"
              : product.petFor === "cat"
              ? "🐱 For Cats"
              : "🐾 Cats & Dogs"}
          </span>
          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-bold text-[#6A329F] shadow-sm">
            {product.leadTime}
          </span>
        </div>

        {/* Content */}
        <div className="mt-4 flex-1 flex flex-col">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF7EB9] line-clamp-1">
            {categoryLabel}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#6A329F] mt-1 leading-snug">
            {product.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#5D4378] mt-1.5 leading-relaxed line-clamp-2">
            {product.description}
          </p>

          <p className="mt-2 text-[11px] font-semibold text-[#6A329F]/70">
            Craft: {product.materials}
          </p>

          {product.customizable && (
            <div className="mt-3">
              <input
                type="text"
                maxLength={18}
                value={petNameNote}
                onChange={(e) => setPetNameNote(e.target.value)}
                placeholder="Optional: Pet name note..."
                className="w-full px-3 py-2 rounded-xl bg-white/90 border border-[#FF7EB9]/30 focus:border-[#6A329F] focus:outline-none text-xs font-semibold text-[#351C4D] placeholder:text-[#6A329F]/40"
              />
            </div>
          )}

          {/* Price + Add to Basket */}
          <div className="mt-auto pt-4 flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold text-[#6A329F]">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-xs font-bold line-through text-[#6A329F]/40">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={handleAdd}
              className={`px-4 py-2.5 rounded-full font-display text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-all ${
                added ? "clay-btn-lavender" : "clay-btn-pink"
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add to Basket
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
