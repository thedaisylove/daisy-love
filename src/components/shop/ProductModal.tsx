"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import { Product } from "@/types/shop";
import { ClayButton } from "@/components/ui/ClayButton";

interface ProductModalProps {
  product: Product | null;
  categoryLabel: string;
  onClose: () => void;
  onAddToBasket: (
    product: Product,
    options: { petNameNote: string; selectedSize?: string; selectedColor?: string }
  ) => void;
}

export function ProductModal({
  product,
  categoryLabel,
  onClose,
  onAddToBasket,
}: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [petNameNote, setPetNameNote] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colorOptions[0]?.name || "");
      setSelectedSize(product.sizes?.[0] || "");
      setPetNameNote("");
      setAdded(false);

      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }
  }, [product]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBasket(product, {
      petNameNote: petNameNote.trim(),
      selectedSize: selectedSize || undefined,
      selectedColor: selectedColor || undefined,
    });
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-lenis-prevent
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#29173B]/45 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          data-lenis-prevent
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-white shadow-2xl border border-[#6A329F]/10 grid grid-cols-1 md:grid-cols-12"
        >
          <button
            type="button"
            aria-label="Close quick view"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#6A329F]/15 text-[#6A329F] hover:bg-[#FFF6FA] flex items-center justify-center cursor-pointer shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left: Studio Product Photo */}
          <div className="md:col-span-6 bg-[#FDF4F8] min-h-[320px]">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Editorial Details & Customization */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pr-8">
                <span className="text-xs font-semibold text-[#6A329F] bg-[#F3EAFC] px-3 py-1 rounded-full">
                  {categoryLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#29173B] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#F5B942] text-[#F5B942]" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#29173B]">
                  {product.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                  <span className="font-display text-2xl font-semibold text-[#6A329F]">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm line-through text-[#6C5782]">
                      ${product.originalPrice}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm text-[#6C5782] leading-relaxed">
                {product.description}
              </p>

              {/* Color Swatches */}
              <div>
                <p className="text-xs font-semibold text-[#29173B] mb-2">
                  Color: <span className="text-[#6A329F]">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colorOptions.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.name}
                      className={`w-7 h-7 rounded-full cursor-pointer border border-black/10 transition-transform ${
                        selectedColor === c.name
                          ? "ring-2 ring-offset-2 ring-[#6A329F] scale-110"
                          : "hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Size Options */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#29173B] mb-2">
                    Size / Edition
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
                          selectedSize === size
                            ? "bg-[#6A329F] text-white border-[#6A329F]"
                            : "bg-white text-[#29173B] border-[#6A329F]/15 hover:border-[#6A329F]/40"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Pet Name / Engraving */}
              {product.customizable && (
                <div>
                  <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                    Custom Pet Name / Monogram Note (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={petNameNote}
                    onChange={(e) => setPetNameNote(e.target.value)}
                    placeholder="e.g. Daisy — Rose Gold Clasp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm font-medium text-[#29173B]"
                  />
                </div>
              )}

              {/* Materials & Care */}
              <div className="rounded-2xl bg-[#FFF6FA] p-4 space-y-2 border border-[#6A329F]/8 text-xs text-[#6C5782]">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[#FF7EB9] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#29173B]">Materials:</strong> {product.materials}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2E86DE] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#29173B]">Care:</strong> {product.careNote}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#6A329F] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#29173B]">Crafting Time:</strong> {product.leadTime}
                  </span>
                </div>
              </div>
            </div>

            <ClayButton variant="pink" size="lg" onClick={handleAdd} className="w-full">
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Basket
                </>
              ) : (
                <>Add to Basket — ${product.price}</>
              )}
            </ClayButton>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
