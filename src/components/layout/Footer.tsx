"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { CategoryId } from "@/types/shop";
import { supabase } from "@/lib/supabase";

interface FooterProps {
  onSelectCategory: (cat: CategoryId) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || subscribing) return;
    setSubscribing(true);
    try {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: cleanEmail });
      // Treat unique violation (23505) gracefully as already subscribed
      if (!error || error.code === "23505") {
        setSubscribed(true);
        setEmail("");
      }
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="relative z-10 border-t border-[#6A329F]/10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Made by Daisy's Love"
                className="w-14 h-14 rounded-full object-cover border border-[#FF7EB9]/30 shadow-sm bg-white"
              />
              <div>
                <h3 className="font-display text-lg font-semibold text-[#6A329F]">
                  Made by Daisy&apos;s Love
                </h3>
                <p className="text-xs text-[#6C5782]">Pet Accessories &amp; Handmade Gifts</p>
              </div>
            </div>
            <p className="text-sm text-[#6C5782] leading-relaxed max-w-sm">
              Small-batch tailored collars, resin and brass pet tags, hand-painted paw portraits,
              and keepsake gift boxes crafted for cherished companions.
            </p>
            <a
              href="https://wa.me/923227709977"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp +923227709977"
              title="WhatsApp +923227709977"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white shadow-sm hover:bg-[#1fb857] transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.08c-.24.68-1.42 1.31-1.97 1.39-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.83-4.2-4.97-4.4-.15-.2-1.19-1.58-1.19-3.01s.75-2.14 1.02-2.43c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.65-.08.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.81 2.02.96.3.15.49.22.56.34.08.13.08.73-.17 1.41Z" />
              </svg>
            </a>
          </div>

          {/* Collections */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#29173B]">
              Collections
            </h4>
            <ul className="space-y-2 text-xs text-[#6C5782]">
              {[
                { id: "color-collars-bows", label: "Collars & Bows" },
                { id: "handmade-name-tags", label: "Handmade Name Tags" },
                { id: "handmade-dog-name-tags", label: "Dog Name Tags" },
                { id: "paw-charms", label: "Paw Charms" },
                { id: "pet-toys", label: "Handmade Soft Toys" },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href="#categories-section"
                    onClick={() => onSelectCategory(link.id as CategoryId)}
                    className="hover:text-[#6A329F] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Gifts & Keepsakes */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#29173B]">
              Gifts &amp; Art
            </h4>
            <ul className="space-y-2 text-xs text-[#6C5782]">
              {[
                { id: "birthday-boxes", label: "Birthday Boxes" },
                { id: "welcome-pet-boxes", label: "Welcome Pet Boxes" },
                { id: "surprise-boxes", label: "Surprise Boxes" },
                { id: "wall-hangings-paw-paintings", label: "Paw Paintings" },
                { id: "pet-photo-frames", label: "Photo Frames & Cards" },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href="#categories-section"
                    onClick={() => onSelectCategory(link.id as CategoryId)}
                    className="hover:text-[#6A329F] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio Dispatch */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#29173B]">
              Small-Batch Studio Drops
            </h4>
            <p className="text-xs text-[#6C5782]">
              Receive early access to seasonal gingham fabrics and limited-run gift trunks.
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F3EAFC] text-[#6A329F] text-xs font-semibold">
                <Check className="w-4 h-4" />
                Subscribed to Daisy&apos;s Love studio notes
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#FFF6FA] border border-[#6A329F]/15 text-xs focus:outline-none focus:border-[#6A329F]"
                />
                <button
                  type="submit"
                  className="clay-btn-lavender px-5 py-2.5 rounded-full font-display text-xs font-semibold cursor-pointer"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#6A329F]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6C5782]">
          <p>© {new Date().getFullYear()} Made by Daisy&apos;s Love. Crafted with care for pets.</p>
          <div className="flex items-center gap-4">
            <span>
              Cash on Delivery • Bank Transfer •{" "}
              <a
                href="https://wa.me/923227709977"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#177E3E] hover:underline"
              >
                WhatsApp Concierge
              </a>
            </span>
            <a href="/admin" className="font-semibold text-[#6A329F] hover:text-[#FF7EB9]">
              Admin Panel
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
