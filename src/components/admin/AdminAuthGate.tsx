"use client";

import React, { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function AdminAuthGate({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || loading) return;
    setLoading(true);
    setError(null);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
      } else {
        onSignedIn();
      }
    } catch {
      setError("Could not connect to Supabase Authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF6FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl luxury-surface p-8 space-y-6">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Made by Daisy's Love"
            className="w-12 h-12 rounded-full object-cover border border-[#FF7EB9]/30 bg-white"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9]">
              Store Back-Office
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#6A329F]">
              Daisy&apos;s Love Admin
            </h1>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="thedaisylove085@gmail.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#6C5782] hover:text-[#6A329F] cursor-pointer transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full clay-btn-lavender py-3 rounded-full font-display font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {loading ? "Signing in..." : "Sign In to Admin Panel"}
          </button>
        </form>

        <div className="text-center">
          <a href="/" className="text-xs font-semibold text-[#6A329F] hover:text-[#FF7EB9]">
            ← Back to Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
