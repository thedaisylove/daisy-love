"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Gift, Heart, PawPrint, Sparkles, Star } from "lucide-react";
import { CATEGORIES } from "@/data/products";
import { CartItem, CustomTagConfig, Product } from "@/types/shop";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { PreloaderCurtain } from "@/components/motion/PreloaderCurtain";
import { FloatingBackdrop } from "@/components/motion/FloatingBackdrop";
import { MarqueeRibbon } from "@/components/motion/MarqueeRibbon";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { KineticHeading } from "@/components/ui/KineticHeading";
import { ClayButton } from "@/components/ui/ClayButton";
import { CatalogSection } from "@/components/shop/CatalogSection";
import { BasketDrawer } from "@/components/shop/BasketDrawer";

const HeroStage3D = dynamic(
  () => import("@/components/three/HeroStage3D").then((m) => m.HeroStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] sm:h-[440px] lg:h-[500px] rounded-[2.5rem] clay-card animate-pulse flex items-center justify-center font-display text-[#6A329F]">
        Loading 3D Kawaii Stage... 🐾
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
        <div className="h-[460px] rounded-[2.8rem] clay-card animate-pulse flex items-center justify-center font-display text-[#6A329F]">
          Warming Up 3D Tag Studio... ✨
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  const [basketOpen, setBasketOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([
    {
      cartKey: "dl-collar-01::Daisy",
      productId: "dl-collar-01",
      name: "Lavender Gingham Bow Collar",
      categoryLabel: "Color Collars & Bows",
      price: 28,
      quantity: 1,
      petNameNote: "Daisy",
      palette: { primary: "#9D6AD2", secondary: "#EADCF8", accent: "#FF7EB9" },
      motif: "collar-bow",
    },
  ]);

  const categoryLabelMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const handleAddProduct = (product: Product, petNameNote: string) => {
    const cleanNote = petNameNote.trim();
    const cartKey = `${product.id}::${cleanNote.toLowerCase()}`;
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
          palette: product.palette,
          motif: product.motif,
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
          palette: {
            primary: config.color.hex,
            secondary: "#FFF0F7",
            accent: "#6A329F",
          },
          motif: config.species === "dog" ? "dog-tag" : "name-tag",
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

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <SmoothScrollProvider>
      <PreloaderCurtain />
      <FloatingBackdrop />

      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar cartCount={cartCount} onOpenBasket={() => setBasketOpen(true)} />

        {/* HERO SECTION */}
        <section
          id="hero-stage-trigger"
          className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#6A329F] text-xs sm:text-sm font-extrabold clay-pill"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF7EB9] animate-pulse" />
                Kawaii Luxury Boutique • Handcrafted in Small Batches
              </motion.div>

              <KineticHeading
                as="h1"
                text="Handmade Pet Magic, Wrapped in Love"
                highlightWord="Magic,"
                className="text-4xl sm:text-6xl font-bold text-[#6A329F]"
              />

              <p className="text-base sm:text-lg text-[#5D4378] leading-relaxed max-w-xl">
                Welcome to <span className="font-bold text-[#6A329F]">Made by Daisy&apos;s Love</span> —
                where pastel claymorphic pet name tags, gingham bow collars, paw paintings,
                and curated birthday &amp; welcome gift boxes come to life in 3D.
              </p>

              {/* Magnetic Claymorphic CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a href="#tag-studio">
                  <ClayButton variant="pink" size="lg">
                    <Sparkles className="w-5 h-5" />
                    Customize 3D Pet Tag
                  </ClayButton>
                </a>
                <a href="#categories-section">
                  <ClayButton variant="cream" size="lg">
                    <PawPrint className="w-5 h-5 text-[#2E86DE]" />
                    Explore 12 Collections
                  </ClayButton>
                </a>
              </div>

              {/* Trust Highlights */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                {[
                  { icon: "🎀", title: "Free Gift Wrap", sub: "Orders over $65" },
                  { icon: "🐾", title: "Custom Names", sub: "Live 3D preview" },
                  { icon: "💌", title: "100% Handmade", sub: "Pet-safe materials" },
                ].map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-2xl bg-white/85 border border-white px-3.5 py-3 clay-pill"
                  >
                    <span className="text-lg">{stat.icon}</span>
                    <p className="font-display text-xs sm:text-sm font-bold text-[#6A329F] mt-1">
                      {stat.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[#5D4378]">{stat.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 3D Hero Stage */}
            <div className="lg:col-span-6">
              <HeroStage3D />
            </div>
          </div>
        </section>

        {/* INFINITE MARQUEE RIBBON */}
        <MarqueeRibbon variant="lavender" />

        {/* LIVE 3D PET NAME TAG STUDIO */}
        <PetNameTagStudio onAddCustomTag={handleAddCustomTag} />

        {/* SECOND MARQUEE */}
        <MarqueeRibbon variant="pink" />

        {/* ALL 12 CATEGORIES CATALOG */}
        <CatalogSection onAddToBasket={handleAddProduct} />

        {/* LUXURY GIFT BOXES & ARTISAN PROMISE SECTION */}
        <section
          id="gift-promise"
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-20"
        >
          <div className="rounded-[2.8rem] bg-gingham-lilac border-2 border-white clay-card p-8 sm:p-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#2E86DE] text-xs font-extrabold uppercase tracking-wider clay-pill mb-3">
                <Gift className="w-3.5 h-3.5" />
                The Daisy&apos;s Love Experience
              </span>
              <KineticHeading
                text="Made to Celebrate Every Milestone"
                highlightWord="Celebrate"
                className="text-3xl sm:text-4xl font-bold text-[#6A329F]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: <Heart className="w-6 h-6 text-[#FF7EB9]" />,
                  title: "Birthday & Welcome Boxes",
                  body: "Curated celebration trunks with crowns, gingham bows, custom tags, and soft handmade toys.",
                },
                {
                  icon: <Star className="w-6 h-6 text-[#2E86DE]" />,
                  title: "Paw Paintings & Photo Frames",
                  body: "Heirloom 3D clay frames, acrylic daisy paw portraits, and milestone memory cards built to treasure forever.",
                },
                {
                  icon: <Sparkles className="w-6 h-6 text-[#6A329F]" />,
                  title: "Easy Local & WhatsApp Checkout",
                  body: "Pay via Cash on Delivery, Bank Transfer, or send your itemized pet-name basket with one click on WhatsApp.",
                },
              ].map((card) => (
                <div key={card.title} className="rounded-3xl bg-white/90 p-6 clay-card">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF0F7] flex items-center justify-center mb-4">
                    {card.icon}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#6A329F]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5D4378] leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>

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
