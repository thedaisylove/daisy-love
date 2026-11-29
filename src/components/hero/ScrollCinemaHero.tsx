"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Film, Sparkles } from "lucide-react";
import { ClayButton } from "@/components/ui/ClayButton";

gsap.registerPlugin(ScrollTrigger);

const HeroStage3D = dynamic(
  () => import("@/components/three/HeroStage3D").then((m) => m.HeroStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#FDF4F8] font-display text-sm text-[#6A329F]">
        Loading interactive 3D stage...
      </div>
    ),
  }
);

const TOTAL_FRAMES = 94;

function getFramePath(index: number) {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(3, "0");
  return `/media/hero-frames/frame-${num}.webp`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;
  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    offsetY = (canvasHeight - drawHeight) / 2;
  } else {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawWidth) / 2;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

const CHAPTERS = [
  { label: "The Cottage", range: [0, 0.25] },
  { label: "Step Inside", range: [0.25, 0.52] },
  { label: "Boutique Magic", range: [0.52, 0.78] },
  { label: "Crafted for You", range: [0.78, 1] },
];

export function ScrollCinemaHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const currentFrameRef = useRef(0);

  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const beat4Ref = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"cinema" | "3d">("cinema");
  const [activeChapter, setActiveChapter] = useState(0);
  const [loadedCount, setLoadedCount] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderFrame = (frameIndex: number) => {
      const clamped = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(frameIndex)));
      currentFrameRef.current = clamped;

      // Find exact loaded frame or nearest earlier loaded frame for zero flicker
      let img = imagesRef.current[clamped];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let i = clamped; i >= 0; i--) {
          const candidate = imagesRef.current[i];
          if (candidate && candidate.complete && candidate.naturalWidth > 0) {
            img = candidate;
            break;
          }
        }
      }
      if (img && img.complete && img.naturalWidth > 0) {
        drawCoverImage(ctx, img, canvas.width, canvas.height);
      }
    };

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(parent.clientWidth * dpr);
      canvas.height = Math.floor(parent.clientHeight * dpr);
      renderFrame(currentFrameRef.current);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Priority load frame 1 immediately, then progressively load remaining frames
    const firstImg = new Image();
    firstImg.src = getFramePath(0);
    firstImg.onload = () => {
      imagesRef.current[0] = firstImg;
      renderFrame(0);
    };

    let cancelled = false;
    const loadRest = () => {
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        const img = new Image();
        img.src = getFramePath(i);
        img.onload = () => {
          if (cancelled) return;
          imagesRef.current[i] = img;
          setLoadedCount((prev) => prev + 1);
          if (currentFrameRef.current === i) {
            renderFrame(i);
          }
        };
      }
    };
    const preloadTimer = window.setTimeout(loadRest, 120);

    // GSAP ScrollTrigger choreography for video scrubbing + 4 title beats
    const state = { frame: 0 };

    const scrollCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p})`;
            }
            const idx = p < 0.25 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
            setActiveChapter((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      // Scrub video frames 0 -> 93 across entire timeline (duration 100 units)
      tl.to(
        state,
        {
          frame: TOTAL_FRAMES - 1,
          ease: "none",
          duration: 100,
          onUpdate: () => renderFrame(state.frame),
        },
        0
      );

      // Beat 1: Visible at start (0..22), fades upward cleanly
      if (beat1Ref.current) {
        tl.fromTo(
          beat1Ref.current,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -36, duration: 14, ease: "power2.in" },
          14
        );
      }

      // Beat 2: Appears 25..50 as kitten & puppy hop through cottage door
      if (beat2Ref.current) {
        tl.fromTo(
          beat2Ref.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 10, ease: "power3.out" },
          25
        ).to(
          beat2Ref.current,
          { opacity: 0, y: -32, duration: 10, ease: "power2.in" },
          45
        );
      }

      // Beat 3: Appears 53..77 as golden sparkles reveal charms & gift boxes
      if (beat3Ref.current) {
        tl.fromTo(
          beat3Ref.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 10, ease: "power3.out" },
          54
        ).to(
          beat3Ref.current,
          { opacity: 0, y: -32, duration: 10, ease: "power2.in" },
          72
        );
      }

      // Beat 4: Final Hero CTA appears 78..100 as kitten & puppy smile at camera
      if (beat4Ref.current) {
        tl.fromTo(
          beat4Ref.current,
          { opacity: 0, y: 36, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 14, ease: "power3.out" },
          78
        );
      }
    }, sectionRef);

    return () => {
      cancelled = true;
      window.clearTimeout(preloadTimer);
      window.removeEventListener("resize", resizeCanvas);
      scrollCtx.revert();
    };
  }, []);

  const preloadPct = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  return (
    <section
      ref={sectionRef}
      id="hero-stage-trigger"
      className="relative w-full h-[320vh] bg-[#FFF6FA]"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-[96px] h-[calc(100vh-96px)] w-full px-3 sm:px-6 pb-4 pt-2">
        <div className="relative w-full h-full rounded-[2rem] overflow-hidden luxury-surface bg-[#29173B]">
          {/* Mode Switcher: Scroll Cinema vs Interactive 3D Charm */}
          <div className="absolute top-4 right-4 z-30 inline-flex p-1 rounded-full bg-white/92 backdrop-blur-md border border-[#6A329F]/15 shadow-md">
            <button
              type="button"
              onClick={() => setMode("cinema")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                mode === "cinema"
                  ? "bg-[#6A329F] text-white"
                  : "text-[#6C5782] hover:text-[#6A329F]"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Scroll Story
            </button>
            <button
              type="button"
              onClick={() => setMode("3d")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                mode === "3d"
                  ? "bg-[#FF7EB9] text-white"
                  : "text-[#6C5782] hover:text-[#6A329F]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              3D Charm
            </button>
          </div>

          {mode === "3d" ? (
            <HeroStage3D />
          ) : (
            <>
              {/* 60fps Scroll-Scrubbed Canvas */}
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full block"
              />

              {/* Subtle Editorial Scrims for Legible Typography without Hiding Pets */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#29173B]/55 via-transparent to-[#29173B]/65" />

              {/* Top-Left Brand Story Pill */}
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2.5">
                <span className="px-3.5 py-1.5 rounded-full bg-white/92 backdrop-blur-md text-xs font-semibold text-[#6A329F] shadow-sm">
                  Made by Daisy&apos;s Love • Boutique Film
                </span>
                {preloadPct < 100 && (
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md text-[11px] font-medium text-white/90 tabular-nums">
                    Buffering {preloadPct}%
                  </span>
                )}
              </div>

              {/* SCROLL TITLE BEAT 1 (Start: 0% -> 25%) */}
              <div
                ref={beat1Ref}
                className="pointer-events-none absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center"
              >
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD4E8] drop-shadow">
                  Pet Accessories &amp; Handmade Gifts
                </p>
                <h1 className="mt-2 font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight drop-shadow-[0_4px_24px_rgba(41,23,59,0.55)] max-w-3xl mx-auto">
                  Handcrafted Luxury for Beloved Pets
                </h1>
              </div>

              {/* SCROLL TITLE BEAT 2 (25% -> 52%) */}
              <div
                ref={beat2Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center"
              >
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD4E8] drop-shadow">
                  Small-Batch Atelier
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight drop-shadow-[0_4px_24px_rgba(41,23,59,0.55)] max-w-3xl mx-auto">
                  Step Inside Our Pastel Studio
                </h2>
                <p className="mt-2 text-sm sm:text-base text-white/90 max-w-xl mx-auto drop-shadow">
                  Tailored gingham bows, whisper-quiet resin tags, and stitched keepsakes.
                </p>
              </div>

              {/* SCROLL TITLE BEAT 3 (52% -> 78%) */}
              <div
                ref={beat3Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-x-0 bottom-20 sm:bottom-24 z-20 px-6 sm:px-12 text-center"
              >
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD4E8] drop-shadow">
                  12 Curated Collections
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight drop-shadow-[0_4px_24px_rgba(41,23,59,0.6)] max-w-3xl mx-auto">
                  Custom Tags, Paw Paintings &amp; Gift Trunks
                </h2>
              </div>

              {/* SCROLL TITLE BEAT 4 (78% -> 100%: Final CTA) */}
              <div
                ref={beat4Ref}
                style={{ opacity: 0 }}
                className={`absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center ${
                  activeChapter === 3 ? "pointer-events-auto" : "pointer-events-none"
                }`}
              >
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD4E8] drop-shadow">
                  Ready to Explore
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight drop-shadow-[0_4px_24px_rgba(41,23,59,0.6)] max-w-2xl mx-auto">
                  Every Piece Made With Love
                </h2>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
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
              </div>

              {/* Bottom Scroll Cue + Chapter Progress */}
              <div className="absolute inset-x-4 sm:inset-x-8 bottom-4 sm:bottom-6 z-20 flex items-center justify-between gap-4">
                <div className="hidden sm:flex items-center gap-2">
                  {CHAPTERS.map((chap, idx) => (
                    <span
                      key={chap.label}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                        activeChapter === idx
                          ? "bg-white text-[#6A329F] shadow-sm"
                          : "bg-black/30 text-white/80 backdrop-blur-md"
                      }`}
                    >
                      0{idx + 1} {chap.label}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md text-xs font-semibold text-white">
                    <ArrowDown className="w-3.5 h-3.5 text-[#FF7EB9]" />
                    Scroll to animate
                  </span>
                  <a
                    href="#collections-overview"
                    className="px-3.5 py-1.5 rounded-full bg-white/92 text-xs font-semibold text-[#6A329F] hover:bg-white shadow-sm"
                  >
                    Skip to Shop
                  </a>
                </div>
              </div>

              {/* Thin Bottom Scroll Progress Line */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 z-30">
                <div
                  ref={progressBarRef}
                  style={{ transform: "scaleX(0)" }}
                  className="h-full origin-left bg-gradient-to-r from-[#FF7EB9] via-[#9D6AD2] to-[#2E86DE]"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
