"use client";

import React, { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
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
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8FBF0] text-[#177E3E] border border-[#25D366]/25 text-xs font-semibold hover:bg-[#d7f7e4] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              WhatsApp Contact: +923227709977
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
