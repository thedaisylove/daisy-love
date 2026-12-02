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

function drawCoverFrame(
  ctx: CanvasRenderingContext2D,
  frame: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const w = frame.naturalWidth;
  const h = frame.naturalHeight;
  if (!w || !h) return;

  const imgRatio = w / h;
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

  ctx.globalAlpha = 1;
  ctx.drawImage(frame, offsetX, offsetY, drawWidth, drawHeight);
}

const CHAPTERS = [
  { label: "The Cottage", progress: 0.02 },
  { label: "Step Inside", progress: 0.34 },
  { label: "Boutique Magic", progress: 0.64 },
  { label: "Crafted for You", progress: 0.94 },
];

export function ScrollCinemaHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const targetFrameRef = useRef(0);
  const renderedFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);

  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const beat4Ref = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"cinema" | "3d">("cinema");
  const [activeChapter, setActiveChapter] = useState(0);
  const [loadedCount, setLoadedCount] = useState(1);

  useEffect(() => {
    if (mode !== "cinema") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const findNearestFrame = (idx: number): HTMLImageElement | null => {
      const exact = framesRef.current[idx];
      if (exact && exact.complete && exact.naturalWidth > 0) return exact;
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const prev = idx - offset >= 0 ? framesRef.current[idx - offset] : null;
        if (prev && prev.complete && prev.naturalWidth > 0) return prev;
        const next = idx + offset < TOTAL_FRAMES ? framesRef.current[idx + offset] : null;
        if (next && next.complete && next.naturalWidth > 0) return next;
      }
      return null;
    };

    const paintSharpFrame = (frameIndex: number) => {
      const idx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(frameIndex)));
      if (idx === lastDrawnFrameRef.current) return;

      const frame = findNearestFrame(idx);
      if (!frame) return;

      lastDrawnFrameRef.current = idx;
      drawCoverFrame(ctx, frame, canvas.width, canvas.height);
    };

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(parent.clientWidth * dpr);
      canvas.height = Math.floor(parent.clientHeight * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastDrawnFrameRef.current = -1;
      paintSharpFrame(renderedFrameRef.current);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    let cancelled = false;

    const preloadFrame = (idx: number): Promise<void> => {
      if (cancelled || framesRef.current[idx]) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = getFramePath(idx);

        const finish = () => {
          if (!cancelled) {
            framesRef.current[idx] = img;
            setLoadedCount((prev) => Math.min(TOTAL_FRAMES, prev + 1));
            if (Math.round(renderedFrameRef.current) === idx) {
              lastDrawnFrameRef.current = -1;
              paintSharpFrame(idx);
            }
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };
        img.onerror = () => resolve();
      });
    };

    // Priority load frame 0 immediately, then 6-worker interleaved queue
    preloadFrame(0).then(() => {
      if (!cancelled) {
        lastDrawnFrameRef.current = -1;
        paintSharpFrame(renderedFrameRef.current);
      }
    });

    const queue: number[] = [];
    for (let i = 1; i < TOTAL_FRAMES; i += 4) queue.push(i);
    for (let i = 1; i < TOTAL_FRAMES; i += 2) {
      if (i % 4 !== 1) queue.push(i);
    }
    for (let i = 2; i < TOTAL_FRAMES; i += 2) queue.push(i);

    let cursor = 0;
    const runWorker = async () => {
      while (!cancelled && cursor < queue.length) {
        const idx = queue[cursor++];
        await preloadFrame(idx);
      }
    };

    const preloadTimer = window.setTimeout(() => {
      for (let w = 0; w < 6; w++) {
        void runWorker();
      }
    }, 40);

    // Passive scroll listener updates target frame cleanly on mobile & desktop
    const updateScrollTarget = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      targetFrameRef.current = rawProgress * (TOTAL_FRAMES - 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scale3d(${rawProgress}, 1, 1)`;
      }
      const idx = rawProgress < 0.25 ? 0 : rawProgress < 0.52 ? 1 : rawProgress < 0.78 ? 2 : 3;
      setActiveChapter((prev) => (prev === idx ? prev : idx));
    };

    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    updateScrollTarget();

    // Smooth 60fps LERP loop drawing one sharp frame per tick (zero ghosting)
    let rafId = 0;
    const tick = () => {
      if (cancelled) return;
      const diff = targetFrameRef.current - renderedFrameRef.current;
      if (Math.abs(diff) > 0.05) {
        renderedFrameRef.current += diff * 0.12;
      } else {
        renderedFrameRef.current = targetFrameRef.current;
      }

      paintSharpFrame(renderedFrameRef.current);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // GSAP ScrollTrigger drives the 4 smooth title beats
    const scrollCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      if (beat1Ref.current) {
        tl.fromTo(
          beat1Ref.current,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -32, duration: 14, ease: "power2.in" },
          13
        );
      }

      if (beat2Ref.current) {
        tl.fromTo(
          beat2Ref.current,
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 10, ease: "power3.out" },
          25
        ).to(
          beat2Ref.current,
          { opacity: 0, y: -28, duration: 10, ease: "power2.in" },
          45
        );
      }

      if (beat3Ref.current) {
        tl.fromTo(
          beat3Ref.current,
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 10, ease: "power3.out" },
          54
        ).to(
          beat3Ref.current,
          { opacity: 0, y: -28, duration: 10, ease: "power2.in" },
          72
        );
      }

      if (beat4Ref.current) {
        tl.fromTo(
          beat4Ref.current,
          { opacity: 0, y: 32, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 14, ease: "power3.out" },
          78
        );
      }
    }, sectionRef);

    return () => {
      cancelled = true;
      window.clearTimeout(preloadTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", updateScrollTarget);
      scrollCtx.revert();
      framesRef.current.fill(null);
    };
  }, [mode]);

  const jumpToChapter = (progress: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: docTop + scrollable * progress,
      behavior: "smooth",
    });
  };

  const preloadPct = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  return (
    <section
      ref={sectionRef}
      id="hero-stage-trigger"
      className="relative w-full h-[220vh] bg-[#FFF6FA]"
    >
      <div className="sticky top-[96px] h-[calc(100vh-96px)] w-full px-3 sm:px-6 pb-4 pt-2">
        <div className="relative w-full h-full rounded-[2rem] overflow-hidden luxury-surface bg-[#29173B]">
          {/* Mode Switcher */}
          <div className="absolute top-4 right-4 z-30 inline-flex p-1 rounded-full bg-white/95 border border-[#6A329F]/15 shadow-md">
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
              <canvas
                ref={canvasRef}
                style={{ transform: "translate3d(0,0,0)" }}
                className="absolute inset-0 w-full h-full block"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#29173B]/52 via-transparent to-[#29173B]/62" />

              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2.5">
                <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-xs font-semibold text-[#6A329F] shadow-sm">
                  Made by Daisy&apos;s Love • Boutique Film
                </span>
                {preloadPct < 100 && (
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-[#29173B]/75 text-[11px] font-medium text-white tabular-nums">
                    HD {preloadPct}%
                  </span>
                )}
              </div>

              {/* SCROLL TITLE BEAT 1 (0% -> 25%) */}
              <div
                ref={beat1Ref}
                className="pointer-events-none absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center will-change-transform"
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
                className="pointer-events-none absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center will-change-transform"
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
                className="pointer-events-none absolute inset-x-0 bottom-20 sm:bottom-24 z-20 px-6 sm:px-12 text-center will-change-transform"
              >
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD4E8] drop-shadow">
                  12 Curated Collections
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight drop-shadow-[0_4px_24px_rgba(41,23,59,0.6)] max-w-3xl mx-auto">
                  Custom Tags, Paw Paintings &amp; Gift Trunks
                </h2>
              </div>

              {/* SCROLL TITLE BEAT 4 (78% -> 100%) */}
              <div
                ref={beat4Ref}
                style={{ opacity: 0 }}
                className={`absolute inset-x-0 top-16 sm:top-20 z-20 px-6 sm:px-12 text-center will-change-transform ${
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

              {/* Bottom Controls */}
              <div className="absolute inset-x-4 sm:inset-x-8 bottom-4 sm:bottom-6 z-20 flex items-center justify-between gap-4">
                <div className="hidden sm:flex items-center gap-2">
                  {CHAPTERS.map((chap, idx) => (
                    <button
                      key={chap.label}
                      type="button"
                      onClick={() => jumpToChapter(chap.progress)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                        activeChapter === idx
                          ? "bg-white text-[#6A329F] shadow-sm"
                          : "bg-[#29173B]/70 text-white/90 hover:bg-[#29173B]/90"
                      }`}
                    >
                      0{idx + 1} {chap.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#29173B]/75 text-xs font-semibold text-white">
                    <ArrowDown className="w-3.5 h-3.5 text-[#FF7EB9]" />
                    Scroll to animate
                  </span>
                  <a
                    href="#collections-overview"
                    className="px-3.5 py-1.5 rounded-full bg-white/95 text-xs font-semibold text-[#6A329F] hover:bg-white shadow-sm"
                  >
                    Skip to Shop
                  </a>
                </div>
              </div>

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
