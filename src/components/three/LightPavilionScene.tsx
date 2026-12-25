"use client";

import React, { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Sun, Sunset, Moon } from "lucide-react";

type LightMode = "day" | "dusk" | "night";

/**
 * Ultra-lightweight demand-rendered 3D architectural study.
 * Zero transmission passes, zero heavy cubemap env, capped DPR [1, 1.5],
 * frameloop="demand" so GPU usage drops to ~0% when idle or off-screen.
 */
function InvalidateOnChange({ trigger }: { trigger: string }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [trigger, invalidate]);
  return null;
}

export function LightPavilionScene({
  title,
  active = true,
}: {
  title: string;
  active?: boolean;
}) {
  const [mode, setMode] = useState<LightMode>("dusk");
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const bg = mode === "day" ? "#1d4455" : mode === "night" ? "#050b13" : "#0b1e2b";
  const accent = mode === "night" ? "#48e5d1" : "#ff9b6a";
  const glow = mode === "night" ? 2.1 : mode === "dusk" ? 1.4 : 0.25;

  return (
    <div className="relative isolate z-0 h-[440px] md:h-[520px] w-full bg-midnight-deep border border-cyan/25 overflow-hidden">
      <Canvas
        frameloop={active && tabVisible ? "demand" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [12.5, 6.0, 15.0], fov: 36 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "default" }}
      >
        <InvalidateOnChange trigger={mode} />
        <color attach="background" args={[bg]} />
        <ambientLight intensity={mode === "day" ? 0.95 : mode === "night" ? 0.35 : 0.6} />
        <directionalLight
          position={mode === "day" ? [10, 16, 10] : [-12, 8, -6]}
          intensity={mode === "day" ? 1.9 : mode === "night" ? 0.45 : 1.5}
          color={mode === "day" ? "#edf4f1" : mode === "night" ? "#7ea4b8" : "#ffbc8a"}
        />

        {/* Grounded minimalist architectural pavilion model */}
        <group position={[0, -0.5, 0]}>
          {/* Plinth */}
          <mesh position={[0, -0.6, 0]}>
            <boxGeometry args={[17, 1.2, 13]} />
            <meshStandardMaterial color="#102c3a" roughness={0.85} />
          </mesh>
          {/* Terrace slab */}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[15.5, 0.24, 11.4]} />
            <meshStandardMaterial color="#25404f" roughness={0.78} />
          </mesh>
          {/* Infinity water plane */}
          <mesh position={[0.4, 0.22, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[12.8, 3.8]} />
            <meshStandardMaterial
              color={mode === "night" ? "#0f4247" : "#18666e"}
              emissive={mode === "night" ? "#1d6b66" : "#0b2e34"}
              emissiveIntensity={0.45}
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
          {/* Lower travertine/concrete core */}
          <mesh position={[-4.5, 1.55, -1.5]}>
            <boxGeometry args={[3.4, 2.8, 5.6]} />
            <meshStandardMaterial color="#849ba8" roughness={0.82} />
          </mesh>
          <mesh position={[4.8, 1.55, -1.8]}>
            <boxGeometry args={[2.8, 2.8, 4.8]} />
            <meshStandardMaterial color="#6e8694" roughness={0.82} />
          </mesh>
          {/* Back wall */}
          <mesh position={[0.2, 1.55, -4.1]}>
            <boxGeometry args={[11, 2.8, 0.4]} />
            <meshStandardMaterial color="#46606e" roughness={0.85} />
          </mesh>
          {/* Interior warm/cyan luminous panel */}
          <mesh position={[0.2, 1.5, -1.6]}>
            <boxGeometry args={[6.4, 2.2, 0.12]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={glow}
            />
          </mesh>
          {/* Tinted glazing */}
          <mesh position={[0.2, 1.5, 1.15]}>
            <boxGeometry args={[6.8, 2.6, 0.05]} />
            <meshStandardMaterial color="#48e5d1" transparent opacity={0.18} roughness={0.1} metalness={0.5} />
          </mesh>
          {/* Cantilever roof slab */}
          <mesh position={[0.3, 3.1, -0.3]}>
            <boxGeometry args={[14.8, 0.28, 8.6]} />
            <meshStandardMaterial color="#07121f" metalness={0.45} roughness={0.4} />
          </mesh>
          {/* Upper volume */}
          <mesh position={[-1.2, 4.5, -1.5]}>
            <boxGeometry args={[9.4, 2.5, 5.2]} />
            <meshStandardMaterial color="#9bb0bb" roughness={0.78} />
          </mesh>
          <mesh position={[-0.8, 4.5, 1.12]}>
            <boxGeometry args={[7.2, 1.9, 0.08]} />
            <meshStandardMaterial
              color="#48e5d1"
              emissive={mode === "day" ? "#1d6b66" : "#48e5d1"}
              emissiveIntensity={mode === "night" ? 0.9 : 0.25}
              transparent
              opacity={0.45}
            />
          </mesh>
          {/* Upper roof blade */}
          <mesh position={[0.2, 5.88, -0.8]}>
            <boxGeometry args={[13.2, 0.24, 7.6]} />
            <meshStandardMaterial color="#07121f" metalness={0.5} roughness={0.38} />
          </mesh>
          {/* Horizon ocean */}
          <mesh position={[0, -1.25, -24]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[140, 90]} />
            <meshStandardMaterial color="#07121f" roughness={0.55} metalness={0.3} />
          </mesh>
        </group>

        <OrbitControls
          enablePan={false}
          minDistance={8}
          maxDistance={24}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>

      <div className="absolute top-4 left-4 flex flex-col gap-1 bg-midnight/85 border border-cyan/25 px-3.5 py-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-cyan">
          Demand-Rendered 3D · Low Power
        </span>
        <span className="font-display text-sm text-mist">{title}</span>
      </div>

      <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-midnight/90 border border-cyan/25 p-1">
        {[
          { id: "day" as const, label: "Day", icon: Sun },
          { id: "dusk" as const, label: "Dusk", icon: Sunset },
          { id: "night" as const, label: "Night", icon: Moon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] cursor-pointer transition-colors ${
              mode === id ? "bg-cyan text-midnight-deep font-medium" : "text-mist/75 hover:text-cyan"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
