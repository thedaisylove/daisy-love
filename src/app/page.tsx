"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, Box, Check, ShieldCheck, Sparkles } from "lucide-react";
import { CATEGORIES } from "@/data/products";
import { CartItem, CategoryId, CustomTagConfig, Product } from "@/types/shop";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { PreloaderCurtain } from "@/components/motion/PreloaderCurtain";
import { FloatingBackdrop } from "@/components/motion/FloatingBackdrop";
import { MarqueeRibbon } from "@/components/motion/MarqueeRibbon";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { KineticHeading } from "@/components/ui/KineticHeading";
import { ClayButton } from "@/components/ui/ClayButton";
import { CatalogSection } from "@/components/shop/CatalogSection";
import { ProductModal } from "@/components/shop/ProductModal";
import { BasketDrawer } from "@/components/shop/BasketDrawer";

const HeroStage3D = dynamic(
  () => import("@/components/three/HeroStage3D").then((m) => m.HeroStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[380px] bg-[#FDF4F8] flex items-center justify-center font-display text-sm text-[#6A329F]">
        Loading interactive 3D charm...
      </div>
    ),
  }
);

const PetNameTagStudio = dynamic(
  () => import("@/components/three/PetNameTagStudio").then((m) => m.PetNameTagStudio),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-[460px] rounded-3xl luxury-surface animate-pulse flex items-center justify-center font-display text-[#6A329F]">
          Loading 3D Pet Name Tag Studio...
        </div>
      </div>
    ),
  }
);

const SPOTLIGHT_COLLECTIONS: {
  id: CategoryId;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    id: "color-collars-bows",
    title: "Collars & Bows",
    subtitle: "Gingham & velvet tailoring",
    image: "/products/collars.jpg",
  },
  {
    id: "handmade-name-tags",
    title: "Resin & Clay Tags",
    subtitle: "Whisper-quiet & waterproof",
    image: "/products/nametags.jpg",
  },
  {
    id: "birthday-boxes",
    title: "Celebration Boxes",
    subtitle: "Birthday & welcome trunks",
    image: "/products/birthday-box.jpg",
  },
  {
    id: "wall-hangings-paw-paintings",
    title: "Paw Art & Frames",
    subtitle: "Heirloom portraits & clay",
    image: "/products/wallart.jpg",
  },
];

export default function HomePage() {
  const [heroMode, setHeroMode] = useState<"editorial" | "3d">("editorial");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>(["dl-collar-01"]);
  const [basketOpen, setBasketOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([
    {
      cartKey: "dl-collar-01::daisy::s",
      productId: "dl-collar-01",
      name: "Lavender Gingham Bow Collar",
      categoryLabel: "Color Collars & Bows",
      price: 28,
      quantity: 1,
      petNameNote: "Daisy",
      selectedColor: "Royal Lavender",
      selectedSize: "S (Small)",
      image: "/products/collars.jpg",
    },
  ]);

  const categoryLabelMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddProduct = (
    product: Product,
    options?: { petNameNote?: string; selectedSize?: string; selectedColor?: string }
  ) => {
    const cleanNote = (options?.petNameNote || "").trim();
    const color = options?.selectedColor || product.colorOptions[0]?.name || "";
    const size = options?.selectedSize || product.sizes?.[0] || "";
    const cartKey = `${product.id}::${cleanNote.toLowerCase()}::${color.toLowerCase()}::${size.toLowerCase()}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          categoryLabel: categoryLabelMap[product.category] || "Handmade",
          price: product.price,
          quantity: 1,
          petNameNote: cleanNote,
          selectedColor: color,
          selectedSize: size,
          image: product.image,
        },
      ];
    });
  };

  const handleAddCustomTag = (config: CustomTagConfig) => {
    const note = `${config.petName} (${config.species.toUpperCase()} • ${config.shape} • ${config.color.name} • ${config.rim} rim)`;
    const cartKey = `custom-tag::${note.toLowerCase()}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: "custom-3d-tag",
          name: `Custom 3D ${config.shape.toUpperCase()} Tag — "${config.petName}"`,
          categoryLabel:
            config.species === "dog" ? "Handmade Dog Name Tags" : "Handmade Name Tags",
          price: 24,
          quantity: 1,
          petNameNote: note,
          selectedColor: config.color.name,
          selectedSize: config.rim === "gold" ? "24k Gold Rim" : "Sterling Silver Rim",
          image: config.species === "dog" ? "/products/dogtags.jpg" : "/products/nametags.jpg",
          customTagMeta: config,
        },
      ];
    });
    setBasketOpen(true);
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateNote = (cartKey: string, note: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, petNameNote: note } : item
      )
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const jumpToCategory = (cat: CategoryId) => {
    setSelectedCategory(cat);
    const el = document.getElementById("categories-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <SmoothScrollProvider>
      <PreloaderCurtain />
      <FloatingBackdrop />

      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          onOpenBasket={() => setBasketOpen(true)}
        />

        {/* EDITORIAL SPLIT HERO */}
        <section
          id="hero-stage-trigger"
          className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-16 sm:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9]">
                Artisan Pet Boutique • Small-Batch Studio
              </p>

              <KineticHeading
                as="h1"
                text="Handcrafted Luxury for Beloved Pets"
                highlightWord="Luxury"
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#6A329F]"
              />

              <p className="text-base sm:text-lg text-[#6C5782] leading-relaxed max-w-xl">
                Tailored gingham bow collars, custom 3D resin and brass pet tags, painted
                paw portraits, and ribbon-wrapped celebration boxes made with care in our
                studio.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a href="#categories-section">
                  <ClayButton variant="pink" size="lg">
                    Shop All 12 Collections
                    <ArrowRight className="w-4 h-4" />
                  </ClayButton>
                </a>
                <a href="#tag-studio">
                  <ClayButton variant="cream" size="lg">
                    Customize 3D Pet Tag
                  </ClayButton>
                </a>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-[#6A329F]/10 max-w-lg">
                <div>
                  <p className="font-display text-lg font-semibold text-[#6A329F] tabular-nums">
                    12
                  </p>
                  <p className="text-xs text-[#6C5782]">Curated categories</p>
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-[#6A329F] tabular-nums">
                    $65+
                  </p>
                  <p className="text-xs text-[#6C5782]">Free gingham gift wrap</p>
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-[#6A329F]">
                    2–4 Days
                  </p>
                  <p className="text-xs text-[#6C5782]">Made to order</p>
                </div>
              </div>
            </div>

            {/* Hero Visual: Campaign Studio Photo + Interactive 3D Stage Toggle */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden luxury-surface aspect-[4/3] sm:aspect-[16/12]">
                {heroMode === "editorial" ? (
                  <motion.img
                    key="hero-editorial"
                    initial={{ opacity: 0.4, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    src="/products/hero-campaign.jpg"
                    alt="Made by Daisy's Love puppy wearing lavender gingham bow collar beside pastel gift box"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <HeroStage3D />
                )}

                {/* Segmented Mode Switcher */}
                <div className="absolute top-4 right-4 z-20 inline-flex p-1 rounded-full bg-white/92 backdrop-blur-md border border-[#6A329F]/15 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setHeroMode("editorial")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      heroMode === "editorial"
                        ? "bg-[#6A329F] text-white"
                        : "text-[#6C5782] hover:text-[#6A329F]"
                    }`}
                  >
                    Editorial Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode("3d")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                      heroMode === "3d"
                        ? "bg-[#FF7EB9] text-white"
                        : "text-[#6C5782] hover:text-[#6A329F]"
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    3D Charm View
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE DIVIDER */}
        <MarqueeRibbon variant="lavender" />

        {/* VISUAL COLLECTION SPOTLIGHT */}
        <section
          id="collections-overview"
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-6"
        >
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9] mb-1.5">
                Signature Edits
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#6A329F]">
                Shop by Collection
              </h2>
            </div>
            <a
              href="#categories-section"
              onClick={() => setSelectedCategory("all")}
              className="text-xs font-semibold text-[#6A329F] hover:text-[#FF7EB9] inline-flex items-center gap-1"
            >
              View all 12
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {SPOTLIGHT_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => jumpToCategory(col.id)}
                className="group text-left rounded-2xl overflow-hidden luxury-surface cursor-pointer"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#FDF4F8]">
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#29173B] group-hover:text-[#6A329F] transition-colors">
                      {col.title}
                    </h3>
                    <p className="text-xs text-[#6C5782]">{col.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6A329F] shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* LIVE 3D PET NAME TAG STUDIO */}
        <PetNameTagStudio onAddCustomTag={handleAddCustomTag} />

        {/* ALL 12 CATEGORIES CATALOG */}
        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onQuickView={(product) => setQuickViewProduct(product)}
          onAddToBasket={handleAddProduct}
        />

        {/* BESPOKE PACKAGING & ARTISAN QUALITY */}
        <section
          id="gift-promise"
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20"
        >
          <div className="rounded-3xl luxury-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#FDF4F8]">
              <img
                src="/products/surprise-box.jpg"
                alt="Hand-wrapped pastel keepsake gift box with lavender silk ribbon and daisy wax seal"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9] mb-2">
                  Unboxing &amp; Craft Standards
                </p>
                <KineticHeading
                  text="Thoughtfully Wrapped, Safely Crafted"
                  highlightWord="Safely"
                  className="text-3xl sm:text-4xl font-semibold text-[#6A329F]"
                />
                <p className="mt-3 text-sm sm:text-base text-[#6C5782] leading-relaxed">
                  Every order arrives nestled in pastel tissue, satin ribbon, and a pressed
                  daisy seal—ready to gift to pet parents or celebrate your companion&apos;s
                  adoption day.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: <ShieldCheck className="w-4 h-4 text-[#2E86DE]" />,
                    title: "Pet-Safe Materials",
                    desc: "Breakaway cat clasps, embroidered plush eyes, and non-toxic imprint clay.",
                  },
                  {
                    icon: <Box className="w-4 h-4 text-[#FF7EB9]" />,
                    title: "Complimentary Gift Wrap",
                    desc: "Orders over $65 automatically unlock our signature gingham ribbon box.",
                  },
                  {
                    icon: <Check className="w-4 h-4 text-[#6A329F]" />,
                    title: "Direct Studio Ordering",
                    desc: "Checkout via COD, Bank Transfer, or one-click itemized WhatsApp.",
                  },
                  {
                    icon: <Sparkles className="w-4 h-4 text-[#FF7EB9]" />,
                    title: "Custom Name Engraving",
                    desc: "Add your pet's name and phone details cleanly inside any product modal.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-[#FFF6FA] p-4 border border-[#6A329F]/8 space-y-1.5"
                  >
                    <div className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#29173B]">
                      {item.icon}
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-[#6C5782] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Footer onSelectCategory={jumpToCategory} />
      </div>

      <ProductModal
        product={quickViewProduct}
        categoryLabel={
          quickViewProduct ? categoryLabelMap[quickViewProduct.category] || "Handmade" : ""
        }
        onClose={() => setQuickViewProduct(null)}
        onAddToBasket={handleAddProduct}
      />

      <BasketDrawer
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onUpdateNote={handleUpdateNote}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />
    </SmoothScrollProvider>
  );
}
