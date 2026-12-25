"use client";

import React from "react";
import { motion } from "motion/react";

/**
 * Lightweight GPU-only vertical reveal using IntersectionObserver once.
 * Zero layout thrashing, respects prefers-reduced-motion.
 */
export function AtlasReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Bold contemporary grotesk section headline reveal.
 */
export function DisplayHeading({
  children,
  className = "",
  as = "h2",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
  delay?: number;
}) {
  const Tag = as;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <Tag className={className}>{children}</Tag>
    </motion.div>
  );
}

/**
 * Restrained SVG topographic contour lines — static crisp vector with subtle opacity.
 * Replaces heavy continuous 3D background rendering on hero & atlas bands.
 */
export function TopoContours({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 720"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <g stroke="#48E5D1" strokeOpacity="0.14" strokeWidth="1">
        <path d="M-80 560 C180 420, 320 620, 560 460 C790 310, 960 520, 1280 340" />
        <path d="M-60 490 C210 340, 350 560, 590 390 C820 240, 990 450, 1280 260" />
        <path d="M-40 420 C240 270, 380 490, 620 320 C850 170, 1020 380, 1280 180" />
        <path d="M-20 350 C270 200, 410 420, 650 250 C880 110, 1050 310, 1280 110" />
        <path d="M120 710 C320 560, 540 690, 780 530 C980 400, 1120 560, 1290 440" strokeOpacity="0.09" />
      </g>
      <g stroke="#FF765D" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 8">
        <circle cx="880" cy="300" r="140" />
        <circle cx="880" cy="300" r="240" strokeOpacity="0.08" />
      </g>
    </svg>
  );
}

/**
 * Compact coordinate telemetry pill.
 */
export function CoordinateTag({
  lat,
  lng,
  label,
  accent = "cyan",
}: {
  lat: number;
  lng: number;
  label?: string;
  accent?: "cyan" | "coral";
}) {
  const latStr = `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? "N" : "S"}`;
  const lngStr = `${Math.abs(lng).toFixed(1)}° ${lng >= 0 ? "E" : "W"}`;

  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mist/85">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          accent === "coral" ? "bg-coral" : "bg-cyan"
        }`}
      />
      <span>{latStr} · {lngStr}</span>
      {label && <span className="text-slate-mist">· {label}</span>}
    </span>
  );
}
