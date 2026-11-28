"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { CartItem } from "@/types/shop";
import { ClayButton } from "@/components/ui/ClayButton";

interface BasketDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onUpdateNote: (cartKey: string, note: string) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

const GIFT_WRAP_THRESHOLD = 65;
const WHATSAPP_NUMBER = "15550199283"; // Placeholder store WhatsApp number

export function BasketDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onUpdateNote,
  onRemoveItem,
  onClearCart,
}: BasketDrawerProps) {
  const [checkoutTab, setCheckoutTab] = useState<"standard" | "whatsapp">("standard");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank">("cod");
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeGiftWrap = subtotal >= GIFT_WRAP_THRESHOLD;
  const remainingForGiftWrap = Math.max(0, GIFT_WRAP_THRESHOLD - subtotal);
  const giftProgress = Math.min(100, (subtotal / GIFT_WRAP_THRESHOLD) * 100);

  const buildWhatsAppUrl = () => {
    const lines = [
      "🌸 *New Order — Made by Daisy's Love* 🐾",
      "",
      ...items.map((item, idx) => {
        const note = item.petNameNote ? ` (Pet Name/Note: "${item.petNameNote}")` : "";
        return `${idx + 1}. ${item.name} x${item.quantity} — $${item.price * item.quantity}${note}`;
      }),
      "",
      `🎀 Gift Wrap: ${freeGiftWrap ? "FREE Luxury Gingham Wrap Unlocked!" : "Standard Pastel Wrap"}`,
      `💖 *Total: $${subtotal}*`,
      customerName ? `👤 Name: ${customerName}` : "",
      address ? `📍 Address: ${address}` : "",
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleStandardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;
    const orderId = `DL-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrderSubmitted(orderId);
    onClearCart();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#351C4D]/35 backdrop-blur-sm"
          />

          {/* Slide-over Basket Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FFF6FA] shadow-2xl border-l-2 border-white flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white/85 backdrop-blur-md border-b border-[#FF7EB9]/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl clay-btn-pink flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#6A329F]">
                    Your Love Basket
                  </h2>
                  <p className="text-xs font-semibold text-[#5D4378]">
                    {items.reduce((a, b) => a + b.quantity, 0)} handmade item(s)
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close basket"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#FFF0F7] text-[#6A329F] hover:bg-[#FF7EB9] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Gift-Wrap Progress Bar */}
            <div className="px-6 py-3.5 bg-gradient-to-r from-[#F6EAFF] to-[#FFEBF4] border-b border-white">
              <div className="flex items-center justify-between text-xs font-bold text-[#6A329F] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-[#FF7EB9]" />
                  {freeGiftWrap
                    ? "Yay! Free Luxury Gingham Gift Wrap Unlocked! 🎀"
                    : `Add $${remainingForGiftWrap} more for FREE Gift Wrap!`}
                </span>
                <span>{Math.round(giftProgress)}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/90 overflow-hidden p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${giftProgress}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 24 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#FF7EB9] via-[#9D6AD2] to-[#2E86DE]"
                />
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {orderSubmitted ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="rounded-[2rem] clay-card p-6 text-center space-y-3"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#2E86DE] mx-auto" />
                  <h3 className="font-display text-2xl font-bold text-[#6A329F]">
                    Order Received with Love!
                  </h3>
                  <p className="text-sm text-[#5D4378]">
                    Reference <span className="font-bold text-[#FF7EB9]">{orderSubmitted}</span>{" "}
                    via{" "}
                    <span className="font-bold">
                      {paymentMethod === "cod" ? "Cash on Delivery (COD)" : "Bank Transfer"}
                    </span>
                    . We&apos;ll start crafting your pet&apos;s goodies right away!
                  </p>
                  <ClayButton
                    variant="lavender"
                    size="sm"
                    onClick={() => {
                      setOrderSubmitted(null);
                      onClose();
                    }}
                  >
                    Continue Shopping 🐾
                  </ClayButton>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 rounded-3xl clay-card mx-auto flex items-center justify-center text-3xl">
                    🐾
                  </div>
                  <p className="font-display text-xl font-bold text-[#6A329F]">
                    Your basket is feeling lonely
                  </p>
                  <p className="text-sm text-[#5D4378] max-w-xs mx-auto">
                    Design a 3D custom tag or pick a handmade gift box to get started!
                  </p>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <div className="space-y-3.5">
                    {items.map((item) => (
                      <motion.div
                        key={item.cartKey}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="rounded-3xl clay-card p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF7EB9]">
                              {item.categoryLabel}
                            </p>
                            <h4 className="font-display text-base font-bold text-[#6A329F] leading-snug">
                              {item.name}
                            </h4>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => onRemoveItem(item.cartKey)}
                            className="text-[#6A329F]/45 hover:text-[#FF7EB9] cursor-pointer p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Custom Pet Name Note per item */}
                        <input
                          type="text"
                          value={item.petNameNote}
                          onChange={(e) => onUpdateNote(item.cartKey, e.target.value)}
                          placeholder="Add custom pet name / gift note..."
                          className="w-full px-3 py-1.5 rounded-xl bg-white/95 border border-[#FF7EB9]/25 focus:border-[#6A329F] focus:outline-none text-xs font-semibold text-[#351C4D]"
                        />

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center gap-2 bg-white rounded-full px-2 py-1 border border-[#6A329F]/15">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, -1)}
                              className="w-6 h-6 rounded-full bg-[#FFF0F7] text-[#6A329F] flex items-center justify-center cursor-pointer hover:bg-[#FF7EB9] hover:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-display font-bold text-sm px-1 text-[#6A329F]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, 1)}
                              className="w-6 h-6 rounded-full bg-[#FFF0F7] text-[#6A329F] flex items-center justify-center cursor-pointer hover:bg-[#FF7EB9] hover:text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-display text-lg font-bold text-[#6A329F]">
                            ${item.price * item.quantity}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Dual Checkout Selector */}
                  <div className="rounded-3xl clay-card p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F4E9FF]">
                      <button
                        type="button"
                        onClick={() => setCheckoutTab("standard")}
                        className={`py-2 rounded-xl font-display text-xs font-bold cursor-pointer transition-all ${
                          checkoutTab === "standard"
                            ? "bg-white text-[#6A329F] shadow-sm"
                            : "text-[#6A329F]/70"
                        }`}
                      >
                        COD / Bank Form
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutTab("whatsapp")}
                        className={`py-2 rounded-xl font-display text-xs font-bold cursor-pointer transition-all ${
                          checkoutTab === "whatsapp"
                            ? "bg-[#25D366] text-white shadow-sm"
                            : "text-[#6A329F]/70"
                        }`}
                      >
                        💬 WhatsApp Order
                      </button>
                    </div>

                    {checkoutTab === "standard" ? (
                      <form onSubmit={handleStandardSubmit} className="space-y-3">
                        <input
                          required
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Your Full Name"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#FF7EB9]/30 text-sm font-semibold focus:outline-none focus:border-[#6A329F]"
                        />
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone / WhatsApp Number"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#FF7EB9]/30 text-sm font-semibold focus:outline-none focus:border-[#6A329F]"
                        />
                        <textarea
                          required
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Delivery Address & City"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#FF7EB9]/30 text-sm font-semibold focus:outline-none focus:border-[#6A329F]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("cod")}
                            className={`py-2 px-3 rounded-xl text-xs font-bold cursor-pointer border ${
                              paymentMethod === "cod"
                                ? "bg-[#6A329F] text-white border-[#6A329F]"
                                : "bg-white text-[#6A329F] border-[#6A329F]/20"
                            }`}
                          >
                            🚚 Cash on Delivery
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("bank")}
                            className={`py-2 px-3 rounded-xl text-xs font-bold cursor-pointer border ${
                              paymentMethod === "bank"
                                ? "bg-[#6A329F] text-white border-[#6A329F]"
                                : "bg-white text-[#6A329F] border-[#6A329F]/20"
                            }`}
                          >
                            🏦 Bank Transfer
                          </button>
                        </div>
                        <ClayButton type="submit" variant="pink" className="w-full">
                          Place Order • ${subtotal}
                        </ClayButton>
                      </form>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-[#5D4378] leading-relaxed">
                          Send your full basket—including custom pet names, gift wrap status,
                          and total—directly to our studio WhatsApp in one tap!
                        </p>
                        <a
                          href={buildWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
                        >
                          <MessageCircle className="w-5 h-5" />
                          One-Click WhatsApp Order (${subtotal})
                        </a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer Subtotal */}
            {items.length > 0 && !orderSubmitted && (
              <div className="px-6 py-4 bg-white border-t border-[#FF7EB9]/20 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#5D4378]">Estimated Total</p>
                  <p className="font-display text-2xl font-bold text-[#6A329F]">${subtotal}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EADCF8] text-[#6A329F] text-xs font-bold">
                  {freeGiftWrap ? "Free Gift Wrap 🎀" : "Handmade with Love 💕"}
                </span>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
