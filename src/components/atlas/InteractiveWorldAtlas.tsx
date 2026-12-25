"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Wind,
  Calendar,
  Mountain,
} from "lucide-react";
import type { Destination, RoomType } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import {
  AnimatedArrow,
  DestinationTransition,
} from "@/components/motion/MotionSystem";
import { EASE_FILM, EASE_TITLE } from "@/lib/motion-config";

function projectPoint(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return { x, y };
}

const LAND_PATHS = [
  "M95 105 L210 85 L275 110 L295 165 L245 215 L210 250 L175 235 L135 190 Z",
  "M245 270 L305 280 L335 345 L305 425 L265 440 L248 370 L235 315 Z",
  "M470 95 L575 82 L605 125 L565 155 L495 160 L465 135 Z",
  "M475 180 L580 185 L625 255 L590 365 L545 405 L505 355 L468 255 Z",
  "M595 85 L855 82 L910 140 L845 205 L780 235 L710 255 L645 225 L605 160 Z",
  "M775 260 L825 268 L845 292 L785 302 Z",
  "M805 335 L905 330 L925 395 L865 425 L805 390 Z",
  "M340 48 L415 44 L430 92 L365 102 Z",
];

export function InteractiveWorldAtlas({
  destinations,
  rooms = [],
  onSelectCallback,
}: {
  destinations: Destination[];
  rooms?: RoomType[];
  onSelectCallback?: (slug: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeDest = destinations[selectedIdx] ?? destinations[0];

  const markers = useMemo(
    () =>
      destinations.map((dest, idx) => ({
        dest,
        idx,
        pt: projectPoint(dest.coordinates.lat, dest.coordinates.lng),
      })),
    [destinations]
  );

  const routePaths = useMemo(() => {
    const paths: string[] = [];
    for (let i = 0; i < markers.length - 1; i++) {
      const a = markers[i]?.pt;
      const b = markers[i + 1]?.pt;
      if (!a || !b) continue;
      const mx = (a.x + b.x) / 2;
      const my = Math.min(a.y, b.y) - 52;
      paths.push(`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`);
    }
    return paths;
  }, [markers]);

  const activeMarker = markers[selectedIdx];
  // Subtle GPU-composited map drift centering focus slightly toward selected coordinate
  const panX = activeMarker ? (500 - activeMarker.pt.x) * 0.08 : 0;
  const panY = activeMarker ? (250 - activeMarker.pt.y) * 0.08 : 0;

  // Bearing rotation for mini N/E/S/W compass dial
  const compassAngle = activeDest
    ? ((activeDest.coordinates.lng + 180) * 0.9 + activeDest.coordinates.lat * 0.8) % 360
    : 0;

  const staysForDest = useMemo(
    () => (activeDest ? rooms.filter((r) => r.destinationId === activeDest.id) : []),
    [rooms, activeDest]
  );

  const selectIndex = (idx: number) => {
    const next = (idx + destinations.length) % destinations.length;
    setSelectedIdx(next);
    const dest = destinations[next];
    if (dest) onSelectCallback?.(dest.slug);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 border border-cyan/20 bg-midnight-deep overflow-hidden">
      {/* Left: Dark Cartographic Interactive Vector Map */}
      <div className="xl:col-span-8 relative bg-midnight atlas-grid-bg p-4 sm:p-6 md:p-8 flex flex-col justify-between min-h-[420px] sm:min-h-[500px] overflow-hidden">
        {/* Top bar: Status + Animated N/E/S/W Compass Dial */}
        <div className="flex items-start justify-between gap-4 z-10">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              Cartographic Mode · {destinations.length} Coordinates
            </span>
            {activeDest && (
              <motion.p
                key={activeDest.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_TITLE }}
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-mist"
              >
                BEARING LOCK: {activeDest.name.toUpperCase()} ·{" "}
                {Math.abs(activeDest.coordinates.lat).toFixed(1)}°
                {activeDest.coordinates.lat >= 0 ? "N" : "S"}{" "}
                {Math.abs(activeDest.coordinates.lng).toFixed(1)}°
                {activeDest.coordinates.lng >= 0 ? "E" : "W"}
              </motion.p>
            )}
          </div>

          {/* Animated Compass Dial inspired by dark cartographic reference */}
          <div
            className="hidden sm:flex relative h-14 w-14 items-center justify-center rounded-full border border-cyan/20 bg-midnight-deep/75"
            aria-hidden="true"
          >
            <span className="absolute top-1 font-mono text-[7px] text-slate-mist">N</span>
            <span className="absolute bottom-1 font-mono text-[7px] text-slate-mist">S</span>
            <span className="absolute left-1.5 font-mono text-[7px] text-slate-mist">W</span>
            <span className="absolute right-1.5 font-mono text-[7px] text-slate-mist">E</span>
            <motion.svg
              viewBox="0 0 48 48"
              className="h-12 w-12"
              animate={{ rotate: compassAngle }}
              transition={{ duration: 0.9, ease: EASE_FILM }}
            >
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#48E5D1"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray="24 102"
              />
              <line x1="24" y1="9" x2="24" y2="17" stroke="#FF765D" strokeWidth="1.5" />
            </motion.svg>
            <span className="h-1.5 w-1.5 rounded-full bg-coral absolute" />
          </div>
        </div>

        {/* Left / Right Floating Cartographic Step Arrows */}
        <button
          type="button"
          aria-label="Previous destination"
          onClick={() => selectIndex(selectedIdx - 1)}
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center border border-cyan/25 bg-midnight/80 text-mist hover:border-coral hover:text-coral transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next destination"
          onClick={() => selectIndex(selectedIdx + 1)}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center border border-cyan/25 bg-midnight/80 text-mist hover:border-coral hover:text-coral transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Interactive SVG Vector Map with smooth pan transform */}
        <div className="relative w-full aspect-[2/1] my-2">
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-full overflow-visible"
            role="img"
            aria-label="Interactive world atlas showing fictional Velora destinations"
          >
            <defs>
              <radialGradient id="atlasOceanGlow" cx="56%" cy="46%" r="56%">
                <stop offset="0%" stopColor="#102C3A" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#07121F" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1000" height="500" fill="url(#atlasOceanGlow)" />

            <motion.g
              animate={{ x: panX, y: panY }}
              transition={{ duration: 0.9, ease: EASE_FILM }}
            >
              {/* Latitude / Longitude Graticule */}
              <g stroke="#48E5D1" strokeOpacity="0.09" strokeWidth="0.75">
                {[100, 200, 300, 400].map((y) => (
                  <line key={`lat-${y}`} x1="-40" y1={y} x2="1040" y2={y} />
                ))}
                {[125, 250, 375, 500, 625, 750, 875].map((x) => (
                  <line key={`lng-${x}`} x1={x} y1="-40" x2={x} y2="540" />
                ))}
              </g>

              {/* Equator */}
              <line
                x1="-40"
                y1="250"
                x2="1040"
                y2="250"
                stroke="#48E5D1"
                strokeOpacity="0.2"
                strokeDasharray="4 6"
                strokeWidth="0.9"
              />

              {/* Landmasses */}
              <g
                fill="#102C3A"
                fillOpacity="0.82"
                stroke="#48E5D1"
                strokeOpacity="0.22"
                strokeWidth="1"
              >
                {LAND_PATHS.map((d, idx) => (
                  <path key={idx} d={d} />
                ))}
              </g>

              {/* Animated Geodesic Route Splines */}
              <g fill="none" stroke="#48E5D1" strokeOpacity="0.48" strokeWidth="1.25" strokeDasharray="5 5">
                {routePaths.map((d, idx) => (
                  <motion.path
                    key={idx}
                    d={d}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 1.15, delay: idx * 0.2, ease: EASE_FILM }}
                  />
                ))}
              </g>

              {/* Minimalist Teardrop Coordinate Pins (numbered 01..04) */}
              {markers.map(({ dest, pt, idx }) => {
                const isSelected = idx === selectedIdx;
                return (
                  <g
                    key={dest.id}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    className="cursor-pointer"
                    onClick={() => selectIndex(idx)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select destination ${dest.name}`}
                    data-cursor="VIEW"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectIndex(idx);
                      }
                    }}
                  >
                    {/* Subtle ground ring when selected */}
                    {isSelected && (
                      <circle
                        r="14"
                        fill="none"
                        stroke="#FF765D"
                        strokeOpacity="0.45"
                        strokeWidth="1.25"
                        className="atlas-ping"
                      />
                    )}
                    <motion.g
                      animate={{
                        scale: isSelected ? 1.2 : 0.96,
                        y: isSelected ? -6 : 0,
                      }}
                      whileHover={{ scale: 1.18, y: -4 }}
                      transition={{ duration: 0.3, ease: EASE_TITLE }}
                    >
                      <path
                        d="M0 0 C-10 -12, -16 -21, -16 -30 A16 16 0 1 1 16 -30 C16 -21, 10 -12, 0 0 Z"
                        fill={isSelected ? "#FF765D" : "#EDF4F1"}
                        stroke="#07121F"
                        strokeWidth="2"
                      />
                      <text
                        y="-26"
                        textAnchor="middle"
                        fill="#07121F"
                        fontSize="11"
                        fontFamily="var(--font-mono)"
                        fontWeight="600"
                      >
                        0{idx + 1}
                      </text>
                    </motion.g>
                    <text
                      y="18"
                      textAnchor="middle"
                      fill={isSelected ? "#EDF4F1" : "#849BA8"}
                      fontSize="10.5"
                      fontFamily="var(--font-mono)"
                      letterSpacing="2"
                      fontWeight={isSelected ? "600" : "400"}
                    >
                      {dest.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </motion.g>
          </svg>
        </div>

        {/* Bottom Selector Strip + Oversized Index Readout (01 / 04) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-cyan/15 z-10">
          <div className="flex flex-wrap gap-2">
            {destinations.map((dest, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => selectIndex(idx)}
                  className={`px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-coral border-coral text-midnight-deep font-medium"
                      : "border-cyan/20 text-mist/80 hover:border-cyan hover:text-cyan"
                  }`}
                >
                  0{idx + 1} · {dest.name}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex sm:hidden items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous destination mobile"
                onClick={() => selectIndex(selectedIdx - 1)}
                className="h-8 w-8 flex items-center justify-center border border-cyan/25 text-mist cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next destination mobile"
                onClick={() => selectIndex(selectedIdx + 1)}
                className="h-8 w-8 flex items-center justify-center border border-cyan/25 text-mist cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="font-display flex items-baseline gap-1.5 select-none">
              <span className="text-3xl sm:text-4xl font-semibold text-cyan leading-none tabular-nums">
                0{selectedIdx + 1}
              </span>
              <span className="font-mono text-xs text-slate-mist">
                / 0{destinations.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Progressive Destination Dossier Panel */}
      <div className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-cyan/20 bg-ocean/28 flex flex-col justify-between">
        {activeDest && (
          <DestinationTransition
            id={activeDest.id}
            className="flex flex-col h-full justify-between"
          >
            <div>
              <div
                data-cursor="EXPLORE"
                className="relative h-56 sm:h-64 w-full overflow-hidden bg-midnight"
              >
                <Image
                  src={activeDest.heroImage}
                  alt={activeDest.name}
                  fill
                  sizes="(max-width: 1280px) 100vw, 480px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/25 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-cyan flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-coral" />
                    {activeDest.regionLabel.split("·")[0]?.trim()}
                  </p>
                  <h3 className="font-display text-4xl font-semibold tracking-[-0.02em] text-mist mt-0.5">
                    {activeDest.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <p className="text-sm text-mist/85 leading-relaxed">
                  {activeDest.shortDescription}
                </p>

                <div className="grid grid-cols-1 gap-2.5 border-y border-cyan/15 py-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-slate-mist">
                      <Mountain className="h-3.5 w-3.5 text-cyan" /> Terrain
                    </span>
                    <span className="text-mist text-right truncate max-w-[60%]">
                      {activeDest.elevationOrSetting}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-slate-mist">
                      <Calendar className="h-3.5 w-3.5 text-cyan" /> Best Season
                    </span>
                    <span className="text-mist">{activeDest.bestSeason}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-slate-mist">
                      <Wind className="h-3.5 w-3.5 text-cyan" /> Climate
                    </span>
                    <span className="text-mist text-right truncate max-w-[60%]">
                      {activeDest.climate.split(",")[0]}
                    </span>
                  </div>
                </div>

                {staysForDest.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-cyan">
                      Available Concept Stays ({staysForDest.length})
                    </p>
                    <div className="space-y-2">
                      {staysForDest.slice(0, 2).map((room) => (
                        <Link
                          key={room.id}
                          href={`/stays/${room.slug}`}
                          className="group flex items-center justify-between border border-cyan/15 bg-midnight/65 px-3.5 py-2.5 hover:border-cyan transition-colors"
                        >
                          <span className="text-xs font-medium text-mist group-hover:text-cyan truncate pr-2">
                            {room.name}
                          </span>
                          <span className="font-mono text-[10px] text-cyan shrink-0">
                            est. {formatCurrency(room.baseNightlyUsd)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 pt-0">
              <Link
                href={`/destinations/${activeDest.slug}`}
                className="group w-full inline-flex items-center justify-center gap-2 bg-cyan hover:bg-mist text-midnight-deep py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors"
              >
                Open {activeDest.name} Dossier
                <AnimatedArrow />
              </Link>
            </div>
          </DestinationTransition>
        )}
      </div>
    </div>
  );
}
