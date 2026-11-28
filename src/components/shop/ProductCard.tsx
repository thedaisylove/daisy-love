"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Eye, Heart, Plus, Star } from "lucide-react";
import { Product } from "@/types/shop";

interface ProductCardProps {
  product: Product;
  categoryLabel: string;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onAddToBasket: (
    product: Product,
    options?: { petNameNote?: string; selectedSize?: string; selectedColor?: string }
  ) => void;
}

export function ProductCard({
  product,
  categoryLabel,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToBasket,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState(
    product.colorOptions[0]?.name || ""
  );
  const [added, setAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToBasket(product, {
      selectedColor,
      selectedSize: product.sizes?.[0],
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onQuickView(product)}
      className="group cursor-pointer flex flex-col rounded-2xl bg-white border border-[#6A329F]/10 overflow-hidden transition-shadow duration-300 hover:shadow-[0_20px_42px_-16px_rgba(106,50,159,0.2)]"
    >
      {/* Studio Photography Frame (4:5) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FDF4F8]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Subtle Top Row: Editorial Badge + Wishlist */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {product.badge ? (
            <span className="px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-md text-[11px] font-semibold text-[#6A329F] border border-[#6A329F]/10 shadow-sm">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className="w-8 h-8 rounded-full bg-white/92 backdrop-blur-md border border-[#6A329F]/10 flex items-center justify-center cursor-pointer transition-transform active:scale-90 shadow-sm"
          >
            <Heart
              className={`w-4 h-4 stroke-[1.75] transition-colors ${
                isWishlisted
                  ? "fill-[#FF7EB9] text-[#FF7EB9]"
                  : "text-[#6A329F]/70 hover:text-[#FF7EB9]"
              }`}
            />
          </button>
        </div>

        {/* Hover Quick-Action Bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="flex-1 py-2 px-3 rounded-full bg-white/95 backdrop-blur-md text-[#6A329F] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-md hover:bg-white cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 stroke-[1.75]" />
            Quick View
          </button>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`flex-1 py-2 px-3 rounded-full font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-colors ${
              added
                ? "bg-[#6A329F] text-white"
                : "bg-[#FF7EB9] hover:bg-[#ef62a4] text-white"
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2]" />
                Added
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[2]" />
                Quick Add
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#6C5782] truncate">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#29173B] tabular-nums shrink-0">
            <Star className="w-3 h-3 fill-[#F5B942] text-[#F5B942]" />
            {product.rating.toFixed(1)}
            <span className="text-[#6C5782]">({product.reviewCount})</span>
          </span>
        </div>

        <h3 className="font-display text-base font-semibold text-[#29173B] mt-1 leading-snug group-hover:text-[#6A329F] transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-[#6C5782] mt-1 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Bottom Row: Swatches + Price */}
        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {product.colorOptions.map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={c.name}
                onClick={() => setSelectedColor(c.name)}
                style={{ backgroundColor: c.hex }}
                className={`w-4 h-4 rounded-full cursor-pointer border border-black/10 transition-transform ${
                  selectedColor === c.name
                    ? "ring-2 ring-offset-1 ring-[#6A329F] scale-110"
                    : "hover:scale-105"
                }`}
              />
            ))}
          </div>

          <div className="flex items-baseline gap-1.5 tabular-nums">
            {product.originalPrice && (
              <span className="text-xs line-through text-[#6C5782]/60">
                ${product.originalPrice}
              </span>
            )}
            <span className="font-display text-lg font-semibold text-[#6A329F]">
              ${product.price}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
