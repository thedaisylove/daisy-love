"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { TAG_COLORS } from "@/data/products";
import { CustomTagConfig, PetSpecies, RimFinish, TagShape } from "@/types/shop";
import { ClayButton } from "@/components/ui/ClayButton";
import { Check, Sparkles as SparklesIcon } from "lucide-react";

function buildTagShape(kind: TagShape, scale = 1): THREE.Shape {
  const s = new THREE.Shape();

  if (kind === "heart") {
    s.moveTo(0, -0.78 * scale);
    s.bezierCurveTo(
      1.15 * scale,
      -0.1 * scale,
      1.15 * scale,
      0.95 * scale,
      0,
      0.48 * scale
    );
    s.bezierCurveTo(
      -1.15 * scale,
      0.95 * scale,
      -1.15 * scale,
      -0.1 * scale,
      0,
      -0.78 * scale
    );
    return s;
  }

  if (kind === "bone") {
    const w = 0.85 * scale;
    const h = 0.3 * scale;
    const r = 0.28 * scale;
    s.moveTo(-w, -h);
    s.absarc(-w, -r * 0.9, r, -Math.PI * 0.5, Math.PI * 1.15, true);
    s.absarc(-w, r * 0.9, r, Math.PI * 0.85, Math.PI * 0.15, true);
    s.lineTo(w - r * 0.4, h);
    s.absarc(w, r * 0.9, r, Math.PI * 0.85, -Math.PI * 0.2, true);
    s.absarc(w, -r * 0.9, r, Math.PI * 0.2, -Math.PI * 0.85, true);
    s.lineTo(-w + r * 0.4, -h);
    return s;
  }

  if (kind === "cloud") {
    s.moveTo(-0.75 * scale, -0.35 * scale);
    s.absarc(-0.62 * scale, -0.05 * scale, 0.36 * scale, Math.PI * 1.35, Math.PI * 0.55, true);
    s.absarc(-0.18 * scale, 0.28 * scale, 0.44 * scale, Math.PI * 0.9, Math.PI * 0.12, true);
    s.absarc(0.36 * scale, 0.22 * scale, 0.38 * scale, Math.PI * 0.72, -Math.PI * 0.15, true);
    s.absarc(0.68 * scale, -0.05 * scale, 0.34 * scale, Math.PI * 0.45, -Math.PI * 0.48, true);
    s.lineTo(-0.75 * scale, -0.35 * scale);
    return s;
  }

  // Default: Paw silhouette badge
  s.absarc(0, -0.08 * scale, 0.76 * scale, 0, Math.PI * 2, false);
  return s;
}

function createNameplateTexture(
  petName: string,
  species: PetSpecies,
  bgHex: string,
  textHex: string,
  shape: TagShape
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle pastel vignette
    const grad = ctx.createRadialGradient(256, 200, 40, 256, 256, 260);
    grad.addColorStop(0, "rgba(255,255,255,0.28)");
    grad.addColorStop(1, "rgba(106,50,159,0.12)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft decorative sparkles
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    const dots = [
      [140, 180, 6],
      [372, 185, 5],
      [165, 340, 5],
      [350, 332, 6],
    ];
    dots.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Species / Brand micro header
    ctx.fillStyle = textHex;
    ctx.globalAlpha = 0.85;
    ctx.font = "700 26px Fredoka, Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const badgeText = species === "cat" ? "CAT • DAISY'S LOVE" : "PUP • DAISY'S LOVE";
    ctx.fillText(badgeText, 256, shape === "heart" ? 215 : 196);

    // Main Pet Name
    ctx.globalAlpha = 1;
    const display = (petName.trim() || "DAISY").slice(0, 12).toUpperCase();
    const fontSize = display.length > 8 ? 56 : display.length > 5 ? 68 : 82;
    ctx.font = `700 ${fontSize}px Fredoka, Nunito, sans-serif`;

    // Soft embossed drop shadow
    ctx.fillStyle = "rgba(53,28,77,0.22)";
    ctx.fillText(display, 258, shape === "heart" ? 276 : 262);

    ctx.fillStyle = textHex;
    ctx.fillText(display, 256, shape === "heart" ? 272 : 258);

    // Cute heart / paw footer
    ctx.font = "600 28px sans-serif";
    ctx.fillText(species === "cat" ? "🐾 ♡ 🐾" : "🦴 🐾 🦴", 256, shape === "heart" ? 328 : 320);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function CustomTagMesh({ config }: { config: CustomTagConfig }) {
  const groupRef = useRef<THREE.Group>(null);

  const { bodyGeo, rimGeo, plateGeo } = useMemo(() => {
    const baseShape = buildTagShape(config.shape, 1);
    const body = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 7,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    body.center();

    const rimShape = buildTagShape(config.shape, 1.07);
    const rim = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    });
    rim.center();

    const plate = new THREE.CircleGeometry(
      config.shape === "bone" ? 0.42 : config.shape === "heart" ? 0.48 : 0.62,
      48
    );

    return { bodyGeo: body, rimGeo: rim, plateGeo: plate };
  }, [config.shape]);

  const plateTex = useMemo(
    () =>
      createNameplateTexture(
        config.petName,
        config.species,
        config.color.hex,
        config.color.textHex,
        config.shape
      ),
    [config.petName, config.species, config.color.hex, config.color.textHex, config.shape]
  );

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      rimGeo.dispose();
      plateGeo.dispose();
    };
  }, [bodyGeo, rimGeo, plateGeo]);

  useEffect(() => {
    return () => {
      plateTex.dispose();
    };
  }, [plateTex]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.7) * 0.22;
    }
  });

  const rimColor = config.rim === "gold" ? "#F7CF6B" : "#E3EAF2";
  const bailY =
    config.shape === "heart"
      ? 0.68
      : config.shape === "bone"
      ? 0.42
      : config.shape === "cloud"
      ? 0.76
      : 0.88;

  return (
    <Float speed={1.9} rotationIntensity={0.2} floatIntensity={0.35}>
      <group ref={groupRef}>
        {/* Metallic Jump Ring & Eyelet */}
        <mesh position={[0, bailY, 0]}>
          <torusGeometry args={[0.14, 0.036, 18, 42]} />
          <meshStandardMaterial color={rimColor} metalness={0.92} roughness={0.14} />
        </mesh>
        <mesh position={[0, bailY + 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.15, 0.03, 18, 42]} />
          <meshStandardMaterial color={rimColor} metalness={0.92} roughness={0.14} />
        </mesh>

        {/* Metallic Rim Halo */}
        <mesh geometry={rimGeo} position={[0, 0, -0.04]}>
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.16} />
        </mesh>

        {/* Glossy Resin / Clay Core Body */}
        <mesh geometry={bodyGeo}>
          <meshPhysicalMaterial
            color={config.color.hex}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.05}
            sheen={0.85}
            sheenColor="#FFFFFF"
          />
        </mesh>

        {/* Extra Toe-Beans when Paw Shape is selected */}
        {config.shape === "paw" && (
          <>
            {[
              [-0.56, 0.78, 0.02, 0.21],
              [-0.2, 0.98, 0.02, 0.22],
              [0.2, 0.98, 0.02, 0.22],
              [0.56, 0.78, 0.02, 0.21],
            ].map(([x, y, z, r], idx) => (
              <mesh key={idx} position={[x, y, z]} scale={[0.92, 1.12, 0.52]}>
                <sphereGeometry args={[r, 24, 24]} />
                <meshPhysicalMaterial
                  color={config.color.hex}
                  roughness={0.15}
                  clearcoat={1}
                  clearcoatRoughness={0.06}
                />
              </mesh>
            ))}
          </>
        )}

        {/* Live Custom Pet Name Enamel Face */}
        <mesh
          geometry={plateGeo}
          position={[0, config.shape === "heart" ? 0.05 : -0.04, 0.185]}
        >
          <meshPhysicalMaterial
            map={plateTex}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>

        {/* Back Engraved Contact Preview */}
        <mesh
          geometry={plateGeo}
          position={[0, config.shape === "heart" ? 0.05 : -0.04, -0.185]}
          rotation={[0, Math.PI, 0]}
        >
          <meshPhysicalMaterial
            color={config.color.hex}
            roughness={0.18}
            clearcoat={0.95}
          />
        </mesh>
      </group>
    </Float>
  );
}

interface PetNameTagStudioProps {
  onAddCustomTag: (config: CustomTagConfig) => void;
}

const SHAPES: { id: TagShape; label: string; emoji: string }[] = [
  { id: "paw", label: "Paw", emoji: "🐾" },
  { id: "heart", label: "Heart", emoji: "💖" },
  { id: "bone", label: "Bone", emoji: "🦴" },
  { id: "cloud", label: "Cloud", emoji: "☁️" },
];

export function PetNameTagStudio({ onAddCustomTag }: PetNameTagStudioProps) {
  const [petName, setPetName] = useState("DAISY");
  const [species, setSpecies] = useState<PetSpecies>("dog");
  const [shape, setShape] = useState<TagShape>("paw");
  const [color, setColor] = useState(TAG_COLORS[0]);
  const [rim, setRim] = useState<RimFinish>("gold");
  const [justAdded, setJustAdded] = useState(false);

  const currentConfig: CustomTagConfig = {
    petName: petName.trim() || "DAISY",
    species,
    shape,
    color,
    rim,
  };

  const handleAdd = () => {
    onAddCustomTag(currentConfig);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section
      id="tag-studio"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="rounded-[2.8rem] clay-card p-6 sm:p-10 lg:p-12 overflow-hidden bg-gradient-to-br from-white via-[#FFF7FB] to-[#F7EEFF]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Live Rotatable 3D Tag Canvas */}
          <div className="lg:col-span-6">
            <div className="relative h-[360px] sm:h-[430px] rounded-[2.2rem] bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#FFE7F3_55%,#EDE0FA_100%)] border-2 border-white shadow-inner overflow-hidden">
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [0, 0.1, 3.6], fov: 40 }}
                gl={{ antialias: true, alpha: true }}
              >
                <ambientLight intensity={0.9} color="#FFF6FA" />
                <directionalLight position={[4, 5, 4]} intensity={1.9} color="#FFF8E8" />
                <directionalLight position={[-4, -2, 3]} intensity={0.95} color="#FFD2EB" />
                <spotLight
                  position={[0, 4, 3]}
                  angle={0.45}
                  penumbra={0.8}
                  intensity={1.6}
                  color={rim === "gold" ? "#FFE099" : "#E8F2FF"}
                />

                <Environment resolution={256}>
                  <Lightformer
                    form="circle"
                    intensity={2.6}
                    color={rim === "gold" ? "#FFF2CC" : "#FFFFFF"}
                    position={[3, 3, 4]}
                    scale={[4, 4, 1]}
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.4}
                    color="#FFD6EA"
                    position={[-3, 1, 2]}
                    scale={[4, 2, 1]}
                  />
                </Environment>

                <CustomTagMesh config={currentConfig} />

                <Sparkles
                  count={26}
                  scale={[3.2, 2.8, 2.4]}
                  size={2.6}
                  speed={0.4}
                  color={rim === "gold" ? "#F7CF6B" : "#2E86DE"}
                />

                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  minPolarAngle={Math.PI / 3}
                  maxPolarAngle={(Math.PI * 2) / 3}
                />
              </Canvas>

              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-white/90 text-xs font-bold text-[#6A329F] clay-pill">
                  🔄 Drag to Rotate 360°
                </span>
              </div>
              <div className="pointer-events-none absolute bottom-4 right-4">
                <span className="px-3.5 py-1.5 rounded-full bg-[#2E86DE] text-white text-xs font-bold shadow">
                  {species === "dog" ? "🐶 Dog Edition" : "🐱 Cat Edition"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Interactive Customizer Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EADCF8] text-[#6A329F] text-xs font-extrabold uppercase tracking-wider mb-3">
                <SparklesIcon className="w-3.5 h-3.5" />
                Live 3D Pet Name Tag Studio
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#6A329F] leading-tight">
                Design Your Pet&apos;s{" "}
                <span className="text-[#FF7EB9]">Dream Tag</span> in 3D
              </h2>
              <p className="mt-2 text-[#5E4278] text-sm sm:text-base">
                Type their name, pick a claymorphic silhouette, and watch your custom
                handmade tag update live with {rim === "gold" ? "24k gold" : "sterling silver"} rim shine.
              </p>
            </div>

            {/* 1. Pet Name + Species */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A329F] mb-1.5">
                  Pet&apos;s Name (Max 12 chars)
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="e.g. DAISY"
                  className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#FF7EB9]/35 focus:border-[#6A329F] focus:outline-none font-display text-lg font-bold text-[#6A329F] shadow-inner"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A329F] mb-1.5">
                  Pet Companion
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["dog", "cat"] as PetSpecies[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpecies(sp)}
                      className={`py-3 rounded-2xl font-display font-semibold text-sm cursor-pointer transition-all ${
                        species === sp
                          ? "bg-[#2E86DE] text-white shadow-md scale-[1.02]"
                          : "bg-white text-[#6A329F] border border-[#6A329F]/15 hover:bg-[#FFF0F7]"
                      }`}
                    >
                      {sp === "dog" ? "🐶 Dog" : "🐱 Cat"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Shape Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6A329F] mb-2">
                Tag Shape
              </label>
              <div className="grid grid-cols-4 gap-2.5">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShape(s.id)}
                    className={`py-2.5 px-2 rounded-2xl font-display font-semibold text-sm cursor-pointer transition-all flex flex-col items-center gap-0.5 ${
                      shape === s.id
                        ? "clay-btn-lavender scale-[1.03]"
                        : "bg-white text-[#6A329F] border border-[#6A329F]/15 hover:border-[#FF7EB9]"
                    }`}
                  >
                    <span className="text-lg">{s.emoji}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Pastel Color + Rim Finish */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A329F] mb-2">
                  Pastel Glaze ({color.name})
                </label>
                <div className="flex items-center gap-2.5">
                  {TAG_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.name}
                      onClick={() => setColor(c)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-9 h-9 rounded-full cursor-pointer transition-transform border-2 border-white shadow-md ${
                        color.id === c.id
                          ? "ring-3 ring-[#6A329F] scale-115"
                          : "hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A329F] mb-2">
                  Metallic Rim Lighting
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["gold", "silver"] as RimFinish[]).map((finish) => (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setRim(finish)}
                      className={`py-2 px-3 rounded-xl font-display font-semibold text-xs uppercase tracking-wider cursor-pointer transition-all ${
                        rim === finish
                          ? "bg-[#6A329F] text-white shadow"
                          : "bg-white text-[#6A329F] border border-[#6A329F]/20"
                      }`}
                    >
                      {finish === "gold" ? "✨ 24k Gold" : "💎 Silver"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. One-Click Add Custom Tag to Basket */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <ClayButton variant="pink" size="lg" onClick={handleAdd} className="w-full sm:w-auto">
                {justAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    Added &quot;{currentConfig.petName}&quot; Tag!
                  </>
                ) : (
                  <>🐾 Add Custom Tag to Basket — $24</>
                )}
              </ClayButton>
              <span className="text-xs font-bold text-[#6A329F]/80">
                Includes free split ring &amp; velvet pouch ✨
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
