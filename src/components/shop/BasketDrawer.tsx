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
import { supabase } from "@/lib/supabase";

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
const WHATSAPP_NUMBER = "923227709977";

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
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [open]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeGiftWrap = subtotal >= GIFT_WRAP_THRESHOLD;
  const remainingForGiftWrap = Math.max(0, GIFT_WRAP_THRESHOLD - subtotal);
  const giftProgress = Math.min(100, (subtotal / GIFT_WRAP_THRESHOLD) * 100);

  const buildWhatsAppUrl = () => {
    const lines = [
      "New Order — Made by Daisy's Love",
      "",
      ...items.map((item, idx) => {
        const meta = [item.selectedColor, item.selectedSize].filter(Boolean).join(" / ");
        const metaPart = meta ? ` [${meta}]` : "";
        const note = item.petNameNote ? ` (Pet Name/Note: "${item.petNameNote}")` : "";
        return `${idx + 1}. ${item.name}${metaPart} x${item.quantity} — $${item.price * item.quantity}${note}`;
      }),
      "",
      `Gift Wrap: ${freeGiftWrap ? "Complimentary Gingham Gift Wrap Unlocked" : "Standard Pastel Wrap"}`,
      `Total: $${subtotal}`,
      customerName ? `Customer: ${customerName}` : "",
      address ? `Delivery Address: ${address}` : "",
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    const orderId = `DL-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      const { error } = await supabase.from("orders").insert({
        order_ref: orderId,
        customer_name: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        payment_method: paymentMethod,
        items: items.map((i) => ({
          product_id: i.productId,
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          pet_name_note: i.petNameNote,
          selected_color: i.selectedColor,
          selected_size: i.selectedSize,
        })),
        subtotal,
        free_gift_wrap: freeGiftWrap,
        status: "pending",
      });

      if (error) {
        setSubmitError(error.message);
      } else {
        setOrderSubmitted(orderId);
        onClearCart();
      }
    } catch {
      setSubmitError("Could not reach order database. Please try WhatsApp Order or retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppClick = () => {
    void supabase.from("orders").insert({
      order_ref: `WA-${Math.floor(10000 + Math.random() * 90000)}`,
      customer_name: customerName.trim() || "WhatsApp Customer",
      phone: phone.trim() || "WhatsApp",
      address: address.trim() || "Provided on WhatsApp",
      payment_method: "whatsapp",
      items: items.map((i) => ({
        product_id: i.productId,
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        pet_name_note: i.petNameNote,
        selected_color: i.selectedColor,
        selected_size: i.selectedSize,
      })),
      subtotal,
      free_gift_wrap: freeGiftWrap,
      status: "pending",
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#29173B]/40 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            data-lenis-prevent
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FFF6FA] shadow-2xl border-l border-[#6A329F]/10 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-white border-b border-[#6A329F]/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F3EAFC] text-[#6A329F] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#29173B]">
                    Shopping Basket
                  </h2>
                  <p className="text-xs text-[#6C5782] tabular-nums">
                    {items.reduce((a, b) => a + b.quantity, 0)} item(s)
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close basket"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#FFF6FA] text-[#6A329F] hover:bg-[#F3EAFC] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Gift-Wrap Progress */}
            <div className="px-6 py-3 bg-white/80 border-b border-[#6A329F]/10">
              <div className="flex items-center justify-between text-xs font-semibold text-[#29173B] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-[#FF7EB9]" />
                  {freeGiftWrap
                    ? "Complimentary Luxury Gingham Gift Wrap Unlocked"
                    : `Add $${remainingForGiftWrap} more for complimentary gift wrap`}
                </span>
                <span className="tabular-nums text-[#6A329F]">{Math.round(giftProgress)}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#EADCF8] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${giftProgress}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#FF7EB9] to-[#6A329F]"
                />
              </div>
            </div>

            {/* Body */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 space-y-4">
              {orderSubmitted ? (
                <div className="rounded-2xl luxury-surface p-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#2E86DE] mx-auto" />
                  <h3 className="font-display text-xl font-semibold text-[#6A329F]">
                    Order Confirmed
                  </h3>
                  <p className="text-sm text-[#6C5782]">
                    Reference <span className="font-semibold text-[#29173B]">{orderSubmitted}</span>{" "}
                    via{" "}
                    <span className="font-semibold text-[#29173B]">
                      {paymentMethod === "cod" ? "Cash on Delivery" : "Bank Transfer"}
                    </span>
                    . Our studio will begin crafting your order shortly.
                  </p>
                  <ClayButton
                    variant="lavender"
                    size="sm"
                    onClick={() => {
                      setOrderSubmitted(null);
                      onClose();
                    }}
                  >
                    Continue Shopping
                  </ClayButton>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <ShoppingBag className="w-10 h-10 text-[#6A329F]/30 mx-auto stroke-[1.5]" />
                  <p className="font-display text-lg font-semibold text-[#29173B]">
                    Your basket is empty
                  </p>
                  <p className="text-xs text-[#6C5782] max-w-xs mx-auto">
                    Explore our 12 handmade collections or customize a 3D pet name tag in the studio.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <motion.div
                        key={item.cartKey}
                        layout
                        className="rounded-2xl luxury-surface p-3.5 space-y-3"
                      >
                        <div className="flex gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-20 rounded-xl object-cover bg-[#FDF4F8] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-[11px] font-semibold text-[#6C5782] truncate">
                                  {item.categoryLabel}
                                </p>
                                <h4 className="font-display text-sm font-semibold text-[#29173B] leading-snug">
                                  {item.name}
                                </h4>
                              </div>
                              <button
                                type="button"
                                aria-label="Remove item"
                                onClick={() => onRemoveItem(item.cartKey)}
                                className="text-[#6C5782] hover:text-[#FF7EB9] cursor-pointer p-1"
                              >
                                <Trash2 className="w-4 h-4 stroke-[1.5]" />
                              </button>
                            </div>

                            {(item.selectedColor || item.selectedSize) && (
                              <p className="text-[11px] text-[#6A329F] mt-1 font-medium">
                                {[item.selectedColor, item.selectedSize].filter(Boolean).join(" • ")}
                              </p>
                            )}

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 rounded-full border border-[#6A329F]/15 px-2 py-0.5 bg-[#FFF6FA]">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.cartKey, -1)}
                                  className="w-5 h-5 rounded-full text-[#6A329F] flex items-center justify-center cursor-pointer hover:bg-white"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-display text-xs font-semibold px-1 tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.cartKey, 1)}
                                  className="w-5 h-5 rounded-full text-[#6A329F] flex items-center justify-center cursor-pointer hover:bg-white"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="font-display text-base font-semibold text-[#6A329F] tabular-nums">
                                ${item.price * item.quantity}
                              </span>
                            </div>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={item.petNameNote}
                          onChange={(e) => onUpdateNote(item.cartKey, e.target.value)}
                          placeholder="Custom pet name or gift message"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#FFF6FA] border border-[#6A329F]/15 focus:border-[#6A329F] focus:outline-none text-xs text-[#29173B]"
                        />
                      </motion.div>
                    ))}
                  </div>

                  {/* Dual Checkout */}
                  <div className="rounded-2xl luxury-surface p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F3EAFC]">
                      <button
                        type="button"
                        onClick={() => setCheckoutTab("standard")}
                        className={`py-2 rounded-lg font-display text-xs font-semibold cursor-pointer transition-colors ${
                          checkoutTab === "standard"
                            ? "bg-white text-[#6A329F] shadow-sm"
                            : "text-[#6C5782]"
                        }`}
                      >
                        COD / Bank Transfer
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutTab("whatsapp")}
                        className={`py-2 rounded-lg font-display text-xs font-semibold cursor-pointer transition-colors ${
                          checkoutTab === "whatsapp"
                            ? "bg-[#25D366] text-white shadow-sm"
                            : "text-[#6C5782]"
                        }`}
                      >
                        WhatsApp Order
                      </button>
                    </div>

                    {checkoutTab === "standard" ? (
                      <form onSubmit={handleStandardSubmit} className="space-y-2.5">
                        <input
                          required
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-medium focus:outline-none focus:border-[#6A329F]"
                        />
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone or WhatsApp Number"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-medium focus:outline-none focus:border-[#6A329F]"
                        />
                        <textarea
                          required
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Street Address, City"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-medium focus:outline-none focus:border-[#6A329F]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("cod")}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer border ${
                              paymentMethod === "cod"
                                ? "bg-[#6A329F] text-white border-[#6A329F]"
                                : "bg-white text-[#29173B] border-[#6A329F]/15"
                            }`}
                          >
                            Cash on Delivery
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("bank")}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer border ${
                              paymentMethod === "bank"
                                ? "bg-[#6A329F] text-white border-[#6A329F]"
                                : "bg-white text-[#29173B] border-[#6A329F]/15"
                            }`}
                          >
                            Bank Transfer
                          </button>
                        </div>
                        {submitError && (
                          <p className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">
                            {submitError}
                          </p>
                        )}
                        <ClayButton type="submit" variant="pink" className="w-full" disabled={submitting}>
                          {submitting ? "Saving Order..." : `Complete Order — $${subtotal}`}
                        </ClayButton>
                      </form>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-[#6C5782] leading-relaxed">
                          Send your formatted basket, custom pet name notes, and total directly to
                          our WhatsApp studio concierge (+923227709977).
                        </p>
                        <a
                          href={buildWhatsAppUrl()}
                          onClick={handleWhatsAppClick}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 px-5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Send Order on WhatsApp — ${subtotal}
                        </a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && !orderSubmitted && (
              <div className="px-6 py-4 bg-white border-t border-[#6A329F]/10 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#6C5782]">Subtotal</p>
                  <p className="font-display text-xl font-semibold text-[#6A329F] tabular-nums">
                    ${subtotal}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#6A329F] bg-[#F3EAFC] px-3 py-1 rounded-full">
                  {freeGiftWrap ? "Free Gift Wrap Included" : "Small-Batch Craft"}
                </span>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
