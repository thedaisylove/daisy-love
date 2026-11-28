"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { CategoryId, Product } from "@/types/shop";
import { KineticHeading } from "@/components/ui/KineticHeading";
import { ProductCard } from "./ProductCard";

interface CatalogSectionProps {
  onAddToBasket: (product: Product, petNameNote: string) => void;
}

export function CatalogSection({ onAddToBasket }: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [petFilter, setPetFilter] = useState<"all" | "dog" | "cat">("all");
  const [query, setQuery] = useState("");

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0],
    [selectedCategory]
  );

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    CATEGORIES.forEach((c) => {
      map[c.id] = c.label;
    });
    return map;
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === "all" || p.category === selectedCategory;
      const petMatch =
        petFilter === "all" || p.petFor === "all" || p.petFor === petFilter;
      const q = query.trim().toLowerCase();
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (categoryLabelMap[p.category] || "").toLowerCase().includes(q);
      return catMatch && petMatch && textMatch;
    });
  }, [selectedCategory, petFilter, query, categoryLabelMap]);

  return (
    <section
      id="categories-section"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#6A329F] text-xs font-extrabold uppercase tracking-wider clay-pill mb-4">
            🐾 12 Curated Handmade Collections
          </span>
          <KineticHeading
            text="Treasures Crafted for Every Paw & Home"
            highlightWord="Treasures"
            className="text-3xl sm:text-5xl font-bold text-[#6A329F]"
          />
          <p className="mt-3 text-[#5D4378] text-sm sm:text-base">
            {activeCategoryObj.emoji} <span className="font-bold">{activeCategoryObj.label}:</span>{" "}
            {activeCategoryObj.tagline}
          </p>
        </div>

        {/* Search + Pet Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6A329F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collars, tags, boxes..."
              className="pl-10 pr-4 py-2.5 rounded-full bg-white border-2 border-[#FF7EB9]/25 focus:border-[#6A329F] focus:outline-none text-sm font-semibold text-[#351C4D] w-full sm:w-60 clay-pill"
            />
          </div>

          <div className="inline-flex p-1 rounded-full bg-white border border-[#6A329F]/15 clay-pill">
            {(
              [
                { id: "all", label: "All Pets" },
                { id: "dog", label: "🐶 Dogs" },
                { id: "cat", label: "🐱 Cats" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPetFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  petFilter === opt.id
                    ? "bg-[#2E86DE] text-white shadow-sm"
                    : "text-[#6A329F] hover:bg-[#FFF0F7]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Framer Motion layoutId Category Filter Pills (All 12 Categories + All) */}
      <div className="mb-10 flex flex-wrap gap-2.5">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`relative px-4 py-2.5 rounded-full font-display text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                isActive
                  ? "text-white"
                  : "text-[#6A329F] bg-white/85 hover:bg-white border border-[#FF7EB9]/25 clay-pill"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-category-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-full clay-btn-lavender -z-0"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-[2.2rem] clay-card p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#6A329F]">
            No matching pastel treasures found 🐾
          </p>
          <p className="mt-2 text-sm text-[#5D4378]">
            Try clearing your search or choosing &quot;All Handmade Treasures&quot;.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryLabel={categoryLabelMap[product.category] || "Handmade"}
                onAddToBasket={onAddToBasket}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
