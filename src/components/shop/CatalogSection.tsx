"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES } from "@/data/products";
import { CategoryId, Product } from "@/types/shop";
import { KineticHeading } from "@/components/ui/KineticHeading";
import { ProductCard } from "./ProductCard";

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onAddToBasket: (
    product: Product,
    options?: { petNameNote?: string; selectedSize?: string; selectedColor?: string }
  ) => void;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

export function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onAddToBasket,
}: CatalogSectionProps) {
  const [petFilter, setPetFilter] = useState<"all" | "dog" | "cat">("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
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
    const base = products.filter((p) => {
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

    if (sortBy === "price-asc") {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...base].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "rating") {
      return [...base].sort((a, b) => b.rating - a.rating);
    }
    return base;
  }, [products, selectedCategory, petFilter, query, sortBy, categoryLabelMap]);

  return (
    <section
      id="categories-section"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="min-w-0 lg:max-w-md xl:max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9] mb-2">
            12 Curated Handmade Collections
          </p>
          <KineticHeading
            text="Crafted for Every Companion"
            highlightWord="Companion"
            className="text-3xl sm:text-5xl font-semibold text-[#6A329F]"
          />
          <p className="mt-3 text-[#6C5782] text-sm sm:text-base">
            <span className="font-semibold text-[#29173B]">
              {activeCategoryObj.label}:
            </span>{" "}
            {activeCategoryObj.tagline}
          </p>
        </div>

        {/* Search + Pet Filter + Sort */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2.5 lg:shrink-0">
          <div className="relative w-full sm:w-48 xl:w-56">
            <Search className="w-4 h-4 text-[#6C5782] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collars, tags, boxes"
              className="pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#6A329F]/15 focus:border-[#6A329F] focus:outline-none text-sm text-[#29173B] w-full"
            />
          </div>

          <div className="inline-flex p-1 rounded-full bg-white border border-[#6A329F]/12 shrink-0">
            {(
              [
                { id: "all", label: "All Pets" },
                { id: "dog", label: "Dogs" },
                { id: "cat", label: "Cats" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPetFilter(opt.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  petFilter === opt.id
                    ? "bg-[#6A329F] text-white"
                    : "text-[#6C5782] hover:text-[#6A329F]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative inline-flex items-center shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#6A329F] absolute left-3.5 pointer-events-none" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none pl-9 pr-8 py-2.5 rounded-full bg-white border border-[#6A329F]/15 text-xs font-semibold text-[#29173B] focus:outline-none focus:border-[#6A329F] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6C5782] absolute right-3 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Framer Motion layoutId Category Filter Pills (All 12 Categories) */}
      <div className="mb-10 flex flex-wrap gap-2 pb-2 border-b border-[#6A329F]/10">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`relative px-3.5 py-2 rounded-full font-display text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                isActive
                  ? "text-white"
                  : "text-[#6C5782] bg-white hover:text-[#6A329F] border border-[#6A329F]/10"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-category-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#6A329F]"
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Count */}
      <div className="mb-6 flex items-center justify-between text-xs font-semibold text-[#6C5782]">
        <span className="tabular-nums">
          Showing {filteredProducts.length} handcrafted piece
          {filteredProducts.length === 1 ? "" : "s"}
        </span>
        {selectedCategory !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className="text-[#6A329F] hover:text-[#FF7EB9] underline underline-offset-4 cursor-pointer"
          >
            View all 12 categories
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl luxury-surface p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#6A329F]">
            No matching pieces found
          </p>
          <p className="mt-2 text-sm text-[#6C5782]">
            Clear your search or reset the pet filter to explore all 12 collections.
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
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onQuickView}
                onAddToBasket={onAddToBasket}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
