"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { TAG_COLORS } from "@/data/products";
import { CustomTagConfig, PetSpecies, RimFinish, TagShape } from "@/types/shop";
import { ClayButton } from "@/components/ui/ClayButton";
import { Check, RotateCw } from "lucide-react";
import { supabase } from "@/lib/supabase";

function buildTagShape(kind: TagShape, scale = 1): THREE.Shape {
  const s = new THREE.Shape();

  if (kind === "heart") {
    s.moveTo(0, -0.78 * scale);
    s.bezierCurveTo(1.15 * scale, -0.1 * scale, 1.15 * scale, 0.95 * scale, 0, 0.48 * scale);
    s.bezierCurveTo(-1.15 * scale, 0.95 * scale, -1.15 * scale, -0.1 * scale, 0, -0.78 * scale);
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

    const grad = ctx.createRadialGradient(256, 200, 40, 256, 256, 260);
    grad.addColorStop(0, "rgba(255,255,255,0.24)");
    grad.addColorStop(1, "rgba(41,23,59,0.1)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = textHex;
    ctx.globalAlpha = 0.8;
    ctx.font = "600 22px Fredoka, Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const badgeText = species === "cat" ? "CAT EDITION" : "DOG EDITION";
    ctx.fillText(badgeText, 256, shape === "heart" ? 215 : 196);

    ctx.globalAlpha = 1;
    const display = (petName.trim() || "DAISY").slice(0, 12).toUpperCase();
    const fontSize = display.length > 8 ? 54 : display.length > 5 ? 66 : 80;
    ctx.font = `700 ${fontSize}px Fredoka, Nunito, sans-serif`;

    ctx.fillStyle = "rgba(41,23,59,0.18)";
    ctx.fillText(display, 258, shape === "heart" ? 276 : 262);

    ctx.fillStyle = textHex;
    ctx.fillText(display, 256, shape === "heart" ? 272 : 258);

    ctx.font = "600 18px Nunito, sans-serif";
    ctx.globalAlpha = 0.78;
    ctx.fillText("MADE BY DAISY'S LOVE", 256, shape === "heart" ? 326 : 318);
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
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.6) * 0.18;
    }
  });

  const rimColor = config.rim === "gold" ? "#F2C663" : "#DCE5EE";
  const bailY =
    config.shape === "heart"
      ? 0.68
      : config.shape === "bone"
      ? 0.42
      : config.shape === "cloud"
      ? 0.76
      : 0.88;

  return (
    <Float speed={1.7} rotationIntensity={0.16} floatIntensity={0.28}>
      <group ref={groupRef}>
        <mesh position={[0, bailY, 0]}>
          <torusGeometry args={[0.14, 0.036, 18, 42]} />
          <meshStandardMaterial color={rimColor} metalness={0.92} roughness={0.14} />
        </mesh>
        <mesh position={[0, bailY + 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.15, 0.03, 18, 42]} />
          <meshStandardMaterial color={rimColor} metalness={0.92} roughness={0.14} />
        </mesh>

        <mesh geometry={rimGeo} position={[0, 0, -0.04]}>
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.16} />
        </mesh>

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

        <mesh
          geometry={plateGeo}
          position={[0, config.shape === "heart" ? 0.05 : -0.04, -0.185]}
          rotation={[0, Math.PI, 0]}
        >
          <meshPhysicalMaterial color={config.color.hex} roughness={0.18} clearcoat={0.95} />
        </mesh>
      </group>
    </Float>
  );
}

interface PetNameTagStudioProps {
  onAddCustomTag: (config: CustomTagConfig) => void;
}

const SHAPES: { id: TagShape; label: string }[] = [
  { id: "paw", label: "Paw" },
  { id: "heart", label: "Heart" },
  { id: "bone", label: "Bone" },
  { id: "cloud", label: "Cloud" },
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
    void supabase.from("custom_tag_designs").insert({
      pet_name: currentConfig.petName,
      species: currentConfig.species,
      shape: currentConfig.shape,
      color_name: currentConfig.color.name,
      color_hex: currentConfig.color.hex,
      rim_finish: currentConfig.rim,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="tag-studio"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="rounded-3xl luxury-surface p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Live 3D Tag Preview */}
          <div className="lg:col-span-6">
            <div className="relative h-[360px] sm:h-[430px] rounded-2xl bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#FBF1F6_62%,#F3EAFC_100%)] border border-[#6A329F]/10 overflow-hidden">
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
                  count={18}
                  scale={[3.2, 2.8, 2.4]}
                  size={2.2}
                  speed={0.35}
                  color={rim === "gold" ? "#F2C663" : "#2E86DE"}
                />

                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  minPolarAngle={Math.PI / 3}
                  maxPolarAngle={(Math.PI * 2) / 3}
                />
              </Canvas>

              <div className="pointer-events-none absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-[11px] font-semibold text-[#6A329F] border border-[#6A329F]/10">
                  <RotateCw className="w-3 h-3" />
                  Drag to inspect 360°
                </span>
              </div>
              <div className="pointer-events-none absolute bottom-4 right-4">
                <span className="px-3 py-1 rounded-full bg-[#2E86DE] text-white text-[11px] font-semibold">
                  {species === "dog" ? "Dog Edition" : "Cat Edition"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Configurator */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF7EB9] mb-2">
                Live 3D Customizer
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#6A329F] leading-tight">
                Pet Name Tag Studio
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#6C5782]">
                Type your pet&apos;s name, choose a sculpted silhouette, and preview your custom
                enamel tag with {rim === "gold" ? "24k gold" : "sterling silver"} trim in real time.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Pet Name (Max 12 characters)
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="DAISY"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/20 focus:border-[#6A329F] focus:outline-none font-display text-base font-semibold text-[#6A329F]"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                  Companion Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["dog", "cat"] as PetSpecies[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpecies(sp)}
                      className={`py-2.5 rounded-xl font-display font-semibold text-xs cursor-pointer border transition-colors ${
                        species === sp
                          ? "bg-[#6A329F] text-white border-[#6A329F]"
                          : "bg-white text-[#29173B] border-[#6A329F]/15 hover:border-[#6A329F]/40"
                      }`}
                    >
                      {sp === "dog" ? "Dog" : "Cat"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-2">
                Tag Silhouette
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShape(s.id)}
                    className={`py-2.5 rounded-xl font-display font-semibold text-xs cursor-pointer border transition-colors ${
                      shape === s.id
                        ? "bg-[#6A329F] text-white border-[#6A329F]"
                        : "bg-white text-[#29173B] border-[#6A329F]/15 hover:border-[#6A329F]/40"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-2">
                  Glaze Color: <span className="text-[#6A329F]">{color.name}</span>
                </label>
                <div className="flex items-center gap-2.5">
                  {TAG_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.name}
                      onClick={() => setColor(c)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-8 h-8 rounded-full cursor-pointer border border-black/10 transition-transform ${
                        color.id === c.id
                          ? "ring-2 ring-offset-2 ring-[#6A329F] scale-110"
                          : "hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29173B] mb-2">
                  Rim Metal Finish
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["gold", "silver"] as RimFinish[]).map((finish) => (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setRim(finish)}
                      className={`py-2 px-3 rounded-xl font-display font-semibold text-xs cursor-pointer border transition-colors ${
                        rim === finish
                          ? "bg-[#6A329F] text-white border-[#6A329F]"
                          : "bg-white text-[#29173B] border-[#6A329F]/15"
                      }`}
                    >
                      {finish === "gold" ? "24k Gold" : "Sterling Silver"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <ClayButton variant="pink" size="lg" onClick={handleAdd} className="w-full sm:w-auto">
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added &quot;{currentConfig.petName}&quot; Tag
                  </>
                ) : (
                  <>Add Custom Tag to Basket — $24</>
                )}
              </ClayButton>
              <span className="text-xs text-[#6C5782]">
                Includes stainless split ring and velvet pouch
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
