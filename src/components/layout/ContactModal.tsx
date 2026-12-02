"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const WHATSAPP_NUMBER = "923227709977";

const INQUIRY_TOPICS = [
  "Custom Order",
  "Collar & Tag Sizing",
  "Gift Box Inquiry",
  "General Question",
] as const;

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState("");

  useEffect(() => {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const lines = [
      "Hello Made by Daisy's Love!",
      "",
      `Name: ${name.trim()}`,
      phone.trim() ? `Phone: ${phone.trim()}` : "",
      `Topic: ${topic}`,
      `Message: ${message.trim()}`,
    ].filter(Boolean);

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setName("");
    setPhone("");
    setTopic(INQUIRY_TOPICS[0]);
    setMessage("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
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
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-white shadow-2xl border border-[#6A329F]/10 p-6 sm:p-8"
          >
            <button
              type="button"
              aria-label="Close contact dialog"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#FFF6FA] border border-[#6A329F]/15 text-[#6A329F] hover:bg-[#F3EAFC] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1.5 pr-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FBF0] text-[#177E3E] text-xs font-semibold">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                WhatsApp Studio Concierge
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#6A329F] pt-1">
                Contact Daisy&apos;s Love
              </h2>
              <p className="text-xs sm:text-sm text-[#6C5782]">
                Share your details below and continue straight to our WhatsApp chat (+923227709977).
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ayesha / Daisy's Pet Parent"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm text-[#29173B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Phone / WhatsApp Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +92 300 1234567"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm text-[#29173B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Topic
                </label>
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                        topic === item
                          ? "bg-[#6A329F] text-white border-[#6A329F]"
                          : "bg-white text-[#6C5782] border-[#6A329F]/15 hover:border-[#6A329F]/40"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you are looking for, pet name, colors, or gift details..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm text-[#29173B]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                Continue to WhatsApp
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
