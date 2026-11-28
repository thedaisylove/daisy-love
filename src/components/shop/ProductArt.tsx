"use client";

import React from "react";
import { Product } from "@/types/shop";

interface ProductArtProps {
  motif: Product["motif"];
  palette: Product["palette"];
  petNamePreview?: string;
}

export function ProductArt({ motif, palette, petNamePreview }: ProductArtProps) {
  const { primary, secondary, accent } = palette;

  return (
    <div
      className="relative w-full h-52 rounded-[1.6rem] overflow-hidden flex items-center justify-center border-2 border-white/90 shadow-inner"
      style={{
        background: `radial-gradient(circle at 30% 25%, #FFFFFF 0%, ${secondary} 62%, ${primary}28 100%)`,
      }}
    >
      {/* Subtle floating sparkle circles */}
      <div
        className="absolute top-4 right-5 w-7 h-7 rounded-full opacity-45 blur-[1px]"
        style={{ backgroundColor: accent }}
      />
      <div
        className="absolute bottom-4 left-5 w-5 h-5 rounded-full opacity-35"
        style={{ backgroundColor: primary }}
      />

      <svg
        viewBox="0 0 180 150"
        className="w-40 h-36 drop-shadow-[0_14px_16px_rgba(106,50,159,0.22)]"
        fill="none"
      >
        <defs>
          <linearGradient id={`grad-${motif}-${primary.replace("#", "")}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="40%" stopColor={primary} stopOpacity="1" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.92" />
          </linearGradient>
        </defs>

        {motif === "collar-bow" && (
          <g>
            {/* Collar Ring */}
            <ellipse
              cx="90"
              cy="86"
              rx="52"
              ry="32"
              stroke={primary}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <ellipse
              cx="90"
              cy="84"
              rx="52"
              ry="32"
              stroke="#FFFFFF"
              strokeOpacity="0.35"
              strokeWidth="4"
            />
            {/* Puffy Bow */}
            <path
              d="M90 54 C64 32, 42 42, 46 62 C49 78, 72 74, 90 62 Z"
              fill={accent}
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <path
              d="M90 54 C116 32, 138 42, 134 62 C131 78, 108 74, 90 62 Z"
              fill={accent}
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle cx="90" cy="58" r="11" fill="#6A329F" stroke="#FFFFFF" strokeWidth="3" />
            {/* Gold bell */}
            <circle cx="90" cy="118" r="10" fill="#F7CF6B" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        )}

        {(motif === "name-tag" || motif === "dog-tag") && (
          <g>
            <circle cx="90" cy="24" r="9" stroke="#F7CF6B" strokeWidth="4" />
            {motif === "dog-tag" ? (
              <rect
                x="34"
                y="46"
                width="112"
                height="62"
                rx="31"
                fill={primary}
                stroke="#F7CF6B"
                strokeWidth="5"
              />
            ) : (
              <path
                d="M46 95 C26 95, 24 66, 46 60 C50 38, 82 34, 96 50 C116 42, 140 58, 134 78 C150 86, 142 110, 122 110 H48 Z"
                fill={primary}
                stroke="#FFFFFF"
                strokeWidth="4"
              />
            )}
            <text
              x="90"
              y="84"
              textAnchor="middle"
              fill="#FFFFFF"
              fontWeight="800"
              fontSize="16"
              fontFamily="Fredoka, sans-serif"
            >
              {petNamePreview || "DAISY"}
            </text>
          </g>
        )}

        {motif === "paw-charm" && (
          <g>
            <circle cx="90" cy="22" r="8" stroke="#F7CF6B" strokeWidth="4" />
            <ellipse cx="90" cy="92" rx="34" ry="28" fill={primary} stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="52" cy="56" r="13" fill={accent} stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="76" cy="40" r="14" fill={primary} stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="106" cy="40" r="14" fill={primary} stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="128" cy="56" r="13" fill={accent} stroke="#FFFFFF" strokeWidth="3.5" />
          </g>
        )}

        {motif === "room-decor" && (
          <g>
            <path d="M22 44 Q90 66 158 44" stroke="#6A329F" strokeWidth="4" strokeLinecap="round" />
            <polygon points="34,47 58,49 46,82" fill={primary} stroke="#FFFFFF" strokeWidth="3" />
            <polygon points="78,54 102,54 90,90" fill={accent} stroke="#FFFFFF" strokeWidth="3" />
            <polygon points="122,49 146,47 134,82" fill={primary} stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="90" cy="112" r="18" fill="#FFFFFF" stroke={primary} strokeWidth="4" />
            <circle cx="90" cy="112" r="7" fill="#F7CF6B" />
          </g>
        )}

        {motif === "paw-painting" && (
          <g>
            <rect
              x="36"
              y="22"
              width="108"
              height="106"
              rx="18"
              fill="#FFFFFF"
              stroke={primary}
              strokeWidth="6"
            />
            <rect x="46" y="32" width="88" height="86" rx="12" fill={secondary} />
            <ellipse cx="90" cy="84" rx="22" ry="18" fill={primary} />
            <circle cx="67" cy="60" r="8" fill={accent} />
            <circle cx="83" cy="50" r="8.5" fill={primary} />
            <circle cx="99" cy="50" r="8.5" fill={primary} />
            <circle cx="114" cy="60" r="8" fill={accent} />
          </g>
        )}

        {(motif === "birthday-box" || motif === "welcome-box" || motif === "surprise-box") && (
          <g>
            <rect
              x="38"
              y="54"
              width="104"
              height="72"
              rx="16"
              fill={primary}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <rect
              x="32"
              y="40"
              width="116"
              height="24"
              rx="10"
              fill={accent}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <rect x="81" y="40" width="18" height="86" fill="#FFFFFF" fillOpacity="0.88" />
            <path
              d="M90 40 C68 18, 56 30, 68 40 M90 40 C112 18, 124 30, 112 40"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="90" cy="88" r="14" fill="#FFFFFF" />
            <text x="90" y="93" textAnchor="middle" fontSize="14">
              {motif === "birthday-box" ? "🎂" : motif === "welcome-box" ? "🐾" : "🎁"}
            </text>
          </g>
        )}

        {motif === "photo-frame" && (
          <g>
            <rect
              x="40"
              y="22"
              width="100"
              height="108"
              rx="22"
              fill={primary}
              stroke="#FFFFFF"
              strokeWidth="5"
            />
            <rect x="56" y="38" width="68" height="76" rx="14" fill="#FFF6FA" />
            <circle cx="90" cy="70" r="16" fill={accent} fillOpacity="0.8" />
            <path d="M74 62 L78 48 L88 58 M106 62 L102 48 L92 58" fill={accent} />
            <circle cx="48" cy="30" r="9" fill="#FFFFFF" />
            <circle cx="48" cy="30" r="4" fill="#F7CF6B" />
          </g>
        )}

        {motif === "memory-card" && (
          <g>
            <rect
              x="54"
              y="32"
              width="82"
              height="96"
              rx="16"
              transform="rotate(8 95 80)"
              fill={accent}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <rect
              x="42"
              y="26"
              width="82"
              height="96"
              rx="16"
              transform="rotate(-6 83 74)"
              fill="#FFFFFF"
              stroke={primary}
              strokeWidth="4"
            />
            <path
              d="M83 84 C68 72, 68 56, 83 64 C98 56, 98 72, 83 84 Z"
              fill={primary}
            />
          </g>
        )}

        {motif === "soft-toy" && (
          <g>
            {/* Plush Bunny / Bear */}
            <ellipse cx="70" cy="38" rx="12" ry="26" fill={primary} stroke="#FFFFFF" strokeWidth="3.5" />
            <ellipse cx="110" cy="38" rx="12" ry="26" fill={primary} stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="90" cy="82" r="38" fill={primary} stroke="#FFFFFF" strokeWidth="4" />
            <ellipse cx="90" cy="92" rx="18" ry="14" fill="#FFF6FA" />
            <circle cx="77" cy="76" r="4" fill="#351C4D" />
            <circle cx="103" cy="76" r="4" fill="#351C4D" />
            <ellipse cx="90" cy="87" rx="5" ry="3.5" fill={accent} />
          </g>
        )}
      </svg>
    </div>
  );
}
