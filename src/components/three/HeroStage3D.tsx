"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function createHeartShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35 * scale);
  s.bezierCurveTo(
    0.55 * scale,
    -0.02 * scale,
    0.55 * scale,
    0.48 * scale,
    0,
    0.26 * scale
  );
  s.bezierCurveTo(
    -0.55 * scale,
    0.48 * scale,
    -0.55 * scale,
    -0.02 * scale,
    0,
    -0.35 * scale
  );
  return s;
}

function createGinghamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFF6FA";
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = "rgba(157, 106, 210, 0.48)";
    ctx.fillRect(0, 0, 64, 128);

    ctx.fillStyle = "rgba(106, 50, 159, 0.36)";
    ctx.fillRect(0, 0, 128, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPawPadGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.52);
  shape.bezierCurveTo(0.66, -0.55, 0.72, -0.05, 0.42, 0.25);
  shape.bezierCurveTo(0.22, 0.45, -0.22, 0.45, -0.42, 0.25);
  shape.bezierCurveTo(-0.72, -0.05, -0.66, -0.55, 0, -0.52);

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 1,
    bevelSize: 0.14,
    bevelThickness: 0.14,
  });
}

function HeroSceneContent({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const masterGroupRef = useRef<THREE.Group>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const bowGroupRef = useRef<THREE.Group>(null);

  const pawPadGeo = useMemo(() => {
    const geo = createPawPadGeometry();
    geo.center();
    return geo;
  }, []);

  const heartGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(createHeartShape(0.45), {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    geo.center();
    return geo;
  }, []);

  const ginghamTex = useMemo(() => createGinghamTexture(), []);

  useEffect(() => {
    return () => {
      pawPadGeo.dispose();
      heartGeo.dispose();
      ginghamTex.dispose();
    };
  }, [pawPadGeo, heartGeo, ginghamTex]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const progress = scrollProgressRef.current;

    if (masterGroupRef.current) {
      const targetRotY = progress * Math.PI * 1.45 + state.pointer.x * 0.28;
      const targetRotX = progress * 0.35 - state.pointer.y * 0.18;
      const targetScale = 1 - progress * 0.18;
      const targetY = Math.sin(t * 1.1) * 0.08 - progress * 0.35;

      masterGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        masterGroupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 5)
      );
      masterGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        masterGroupRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 5)
      );
      masterGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(masterGroupRef.current.scale.x, targetScale, Math.min(1, delta * 5))
      );
      masterGroupRef.current.position.y = THREE.MathUtils.lerp(
        masterGroupRef.current.position.y,
        targetY,
        Math.min(1, delta * 5)
      );
    }

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = t * 0.55 + progress * 2.2;
      orbitGroupRef.current.rotation.z = Math.sin(t * 0.6) * 0.16;
    }

    if (bowGroupRef.current) {
      bowGroupRef.current.rotation.z = Math.sin(t * 1.5) * 0.08 + 0.14;
      bowGroupRef.current.position.y = 1.15 + Math.cos(t * 1.7) * 0.06;
    }
  });

  const toePositions: [number, number, number, number][] = [
    [-0.78, 0.44, 0.02, 0.28],
    [-0.28, 0.78, 0.04, 0.3],
    [0.28, 0.78, 0.04, 0.3],
    [0.78, 0.44, 0.02, 0.28],
  ];

  const miniHearts = [
    { angle: 0, radius: 1.9, y: 0.4, color: "#FF7EB9", scale: 0.9 },
    { angle: 1.25, radius: 2.05, y: -0.35, color: "#2E86DE", scale: 0.75 },
    { angle: 2.5, radius: 1.85, y: 0.65, color: "#9D6AD2", scale: 0.85 },
    { angle: 3.8, radius: 2.0, y: -0.5, color: "#FF9FCE", scale: 0.72 },
    { angle: 5.05, radius: 1.95, y: 0.15, color: "#6A329F", scale: 0.8 },
  ];

  return (
    <group ref={masterGroupRef}>
      <Float speed={2.1} rotationIntensity={0.28} floatIntensity={0.45}>
        {/* Main Glossy Pastel Paw Charm */}
        <group position={[0, -0.15, 0]}>
          {/* Gold Charm Bail Ring */}
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.16, 0.042, 20, 48]} />
            <meshPhysicalMaterial
              color="#F8D27C"
              metalness={0.85}
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>

          {/* Outer Cream Medallion Cushion */}
          <mesh position={[0, -0.02, -0.18]}>
            <cylinderGeometry args={[1.18, 1.22, 0.24, 48]} />
            <meshPhysicalMaterial
              color="#FFF0F7"
              roughness={0.22}
              clearcoat={0.9}
              clearcoatRoughness={0.1}
              sheen={0.7}
              sheenColor="#FFFFFF"
            />
          </mesh>

          {/* Main Paw Pad */}
          <mesh geometry={pawPadGeo} position={[0, -0.16, 0.06]}>
            <meshPhysicalMaterial
              color="#FF7EB9"
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.06}
              sheen={0.9}
              sheenColor="#FFD8EA"
            />
          </mesh>

          {/* 4 Plump Toe Beans */}
          {toePositions.map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z + 0.08]} scale={[0.92, 1.15, 0.72]}>
              <sphereGeometry args={[r, 32, 32]} />
              <meshPhysicalMaterial
                color={i === 1 || i === 2 ? "#FF7EB9" : "#FFA3CE"}
                roughness={0.15}
                clearcoat={1}
                clearcoatRoughness={0.07}
              />
            </mesh>
          ))}

          {/* Floating Lavender Gingham Bow */}
          <group ref={bowGroupRef} position={[0.42, 1.15, 0.28]} rotation={[0.1, -0.15, 0.14]}>
            {/* Left Loop */}
            <mesh position={[-0.36, 0.06, 0]} rotation={[0.2, 0.15, 0.35]} scale={[1.2, 0.82, 0.55]}>
              <torusGeometry args={[0.26, 0.12, 20, 40]} />
              <meshPhysicalMaterial
                map={ginghamTex}
                roughness={0.35}
                clearcoat={0.5}
                sheen={0.8}
                sheenColor="#EADCF8"
              />
            </mesh>
            {/* Right Loop */}
            <mesh position={[0.36, 0.06, 0]} rotation={[0.2, -0.15, -0.35]} scale={[1.2, 0.82, 0.55]}>
              <torusGeometry args={[0.26, 0.12, 20, 40]} />
              <meshPhysicalMaterial
                map={ginghamTex}
                roughness={0.35}
                clearcoat={0.5}
                sheen={0.8}
                sheenColor="#EADCF8"
              />
            </mesh>
            {/* Center Bow Knot */}
            <mesh scale={[0.95, 1.05, 0.85]}>
              <sphereGeometry args={[0.17, 24, 24]} />
              <meshPhysicalMaterial
                color="#6A329F"
                roughness={0.25}
                clearcoat={0.85}
              />
            </mesh>
            {/* Ribbon Tails */}
            <mesh position={[-0.18, -0.32, -0.02]} rotation={[0, 0, 0.28]}>
              <boxGeometry args={[0.18, 0.44, 0.05]} />
              <meshPhysicalMaterial map={ginghamTex} roughness={0.35} />
            </mesh>
            <mesh position={[0.18, -0.32, -0.02]} rotation={[0, 0, -0.28]}>
              <boxGeometry args={[0.18, 0.44, 0.05]} />
              <meshPhysicalMaterial map={ginghamTex} roughness={0.35} />
            </mesh>
          </group>
        </group>
      </Float>

      {/* Orbiting Mini Hearts */}
      <group ref={orbitGroupRef}>
        {miniHearts.map((item, idx) => {
          const x = Math.cos(item.angle) * item.radius;
          const z = Math.sin(item.angle) * item.radius;
          return (
            <Float key={idx} speed={2.6 + idx * 0.25} floatIntensity={0.35}>
              <mesh
                geometry={heartGeo}
                position={[x, item.y, z]}
                rotation={[0, -item.angle, 0]}
                scale={item.scale}
              >
                <meshPhysicalMaterial
                  color={item.color}
                  roughness={0.14}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                />
              </mesh>
            </Float>
          );
        })}
      </group>

      <Sparkles
        count={42}
        scale={[4.8, 3.8, 3.8]}
        size={3.2}
        speed={0.45}
        color="#FF7EB9"
      />
      <Sparkles
        count={24}
        scale={[4.2, 3.6, 3.6]}
        size={2.8}
        speed={0.35}
        color="#2E86DE"
      />
    </group>
  );
}

export function HeroStage3D() {
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: "#hero-stage-trigger",
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] rounded-[2.5rem] clay-card overflow-hidden">
      {/* Subtle inner pastel backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.95)_0%,rgba(255,228,242,0.72)_58%,rgba(234,220,248,0.55)_100%)]" />

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 5.1], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} color="#FFF6FA" />
        <directionalLight position={[4, 6, 5]} intensity={1.7} color="#FFFFFF" />
        <directionalLight position={[-4, -2, 3]} intensity={0.8} color="#FF9FCE" />
        <pointLight position={[2, 3, 2]} intensity={1.1} color="#2E86DE" />

        <Environment resolution={256}>
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#FFFFFF"
            position={[3, 4, 4]}
            scale={[4, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#FFE0F0"
            position={[-4, 1, 2]}
            scale={[5, 3, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.3}
            color="#D9ECFF"
            position={[0, -3, 3]}
            scale={[4, 4, 1]}
          />
        </Environment>

        <HeroSceneContent scrollProgressRef={scrollProgressRef} />
      </Canvas>

      {/* Cute floating caption pill */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md text-xs font-bold text-[#6A329F] clay-pill">
          ✨ Interactive 3D Clay Charm
        </span>
        <span className="px-3.5 py-1.5 rounded-full bg-[#FF7EB9]/90 text-xs font-bold text-white shadow-sm">
          Scroll to Spin 🐾
        </span>
      </div>
    </div>
  );
}
