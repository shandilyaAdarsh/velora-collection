"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { Compass, Users } from "lucide-react";
import type { Destination, Experience, JournalArticle, RoomType } from "@/lib/types";
import { InteractiveWorldAtlas } from "@/components/atlas/InteractiveWorldAtlas";
import { CoordinateTag, TopoContours } from "@/components/motion/AtlasMotion";
import {
  AnimatedArrow,
  ImageReveal,
  MagneticButton,
  ParallaxImage,
  RevealText,
  SectionReveal,
  SplitHeading,
} from "@/components/motion/MotionSystem";
import {
  EASE_FILM,
  EASE_MASK,
  EASE_TITLE,
  SPRING_LENS,
} from "@/lib/motion-config";
import { useVelora } from "@/components/providers/Providers";
import { formatCurrency } from "@/lib/utils";

export function AtlasHomepage({
  destinations,
  rooms,
  experiences,
  journal,
}: {
  destinations: Destination[];
  rooms: RoomType[];
  experiences: Experience[];
  journal: JournalArticle[];
}) {
  const { openBookingDrawer } = useVelora();
  const [heroIdx, setHeroIdx] = useState(0);
  const [stayCategory, setStayCategory] = useState<"all" | RoomType["category"]>("all");

  const activeHero = destinations[heroIdx] ?? destinations[0];

  // Pointer-responsive subtle hero parallax & circular lens drift (ZERO React re-renders)
  const rawPx = useMotionValue(0);
  const rawPy = useMotionValue(0);
  const bgX = useSpring(rawPx, SPRING_LENS);
  const bgY = useSpring(rawPy, SPRING_LENS);

  const handleHeroPointer = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawPx.set(nx * -18);
    rawPy.set(ny * -14);
  };

  const filteredStays = useMemo(
    () =>
      stayCategory === "all"
        ? rooms.slice(0, 4)
        : rooms.filter((r) => r.category === stayCategory).slice(0, 4),
    [rooms, stayCategory]
  );

  // Timeline progress ratio along bottom expedition rail (0% -> 100%)
  const timelineProgress =
    destinations.length > 1 ? heroIdx / (destinations.length - 1) : 1;

  return (
    <div className="bg-midnight text-mist overflow-x-clip">
      {/* A. CINEMATIC HERO — APERTURE LENS + ROUTE SPLINE + TIMELINE RAIL */}
      <section
        onPointerMove={handleHeroPointer}
        onPointerLeave={() => {
          rawPx.set(0);
          rawPy.set(0);
        }}
        className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-midnight-deep"
      >
        {/* Background Atmospheric Aerial Layer (slowly scales 1.08 -> 1.0 + pointer pan) */}
        <motion.div
          style={{ x: bgX, y: bgY }}
          className="absolute -inset-6 will-change-transform"
        >
          <AnimatePresence mode="wait">
            {activeHero && (
              <motion.div
                key={activeHero.id}
                initial={{ opacity: 0.35, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1.0 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 1.35, ease: EASE_FILM }}
                className="relative h-full w-full"
              >
                <Image
                  src={activeHero.heroImage}
                  alt={activeHero.name}
                  fill
                  priority={heroIdx === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Deep Midnight Navy Mood Wash */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,18,31,0.78) 0%, rgba(16,44,58,0.58) 45%, rgba(7,18,31,0.92) 92%, #07121F 100%)",
          }}
        />

        {/* Villes & Paysages-Inspired Sunlit Circular Aperture Spotlight (desktop) */}
        {activeHero && (
          <motion.div
            aria-hidden="true"
            initial={{ clipPath: "circle(0% at 50% 50%)", opacity: 0 }}
            animate={{ clipPath: "circle(50% at 50% 50%)", opacity: 1 }}
            transition={{ duration: 1.25, delay: 0.25, ease: EASE_MASK }}
            className="pointer-events-none hidden lg:block absolute left-[56%] top-[50%] -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full overflow-hidden border border-cyan/25"
          >
            <motion.div
              key={`lens-${activeHero.id}`}
              initial={{ scale: 1.12, opacity: 0.4 }}
              animate={{ scale: 1.02, opacity: 1 }}
              transition={{ duration: 1.1, ease: EASE_FILM }}
              className="relative h-full w-full"
            >
              <Image
                src={activeHero.heroImage}
                alt=""
                fill
                sizes="480px"
                className="object-cover brightness-110"
              />
            </motion.div>
            {/* Crosshair reticle center inside lens */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="h-10 w-10 rounded-full border border-mist/55 flex items-center justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              </span>
            </div>
          </motion.div>
        )}

        {/* Restrained Animated Curved SVG Expedition Waypoint Spline */}
        <svg
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none hidden md:block absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <motion.path
            d="M-20 410 C 210 290, 420 460, 680 370 C 930 280, 1140 430, 1460 310"
            stroke="#48E5D1"
            strokeOpacity="0.28"
            strokeWidth="1"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.8, delay: 0.2, ease: EASE_FILM }}
          />
          <motion.circle
            cx="320"
            cy="374"
            r="4"
            fill="#EDF4F1"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.8, scale: 1 }}
            transition={{ delay: 0.9, duration: 0.4 }}
          />
          <motion.circle
            cx="1095"
            cy="366"
            r="4"
            fill="#48E5D1"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.85, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.4 }}
          />
        </svg>

        {/* Subtle Static Topographic Contour Layer */}
        <TopoContours className="absolute inset-0 w-full h-full opacity-55" />

        {/* Hero Foreground Composition */}
        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-5 md:px-10 pt-28 md:pt-32 flex-1 flex flex-col justify-between pb-8">
          {/* Top Coordinate Telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan/15 pb-4">
            <motion.div
              key={`coord-${activeHero?.id}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: EASE_TITLE }}
            >
              {activeHero && (
                <CoordinateTag
                  lat={activeHero.coordinates.lat}
                  lng={activeHero.coordinates.lng}
                  label={`WAYPOINT 0${heroIdx + 1} · ${activeHero.name.toUpperCase()}`}
                  accent="coral"
                />
              )}
            </motion.div>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-mist/70">
              Fictional Concept Atlas · Demo Inventory
            </span>
          </div>

          {/* Monumental Staggered Display Headline */}
          <div className="py-10 md:py-12 max-w-2xl space-y-5">
            <RevealText delay={0.12}>
              <p className="font-mono text-[11px] uppercase tracking-[0.34em] text-cyan inline-flex items-center gap-2.5">
                <Compass className="h-3.5 w-3.5 text-coral" />
                The World Is Your Way Out
              </p>
            </RevealText>

            <SplitHeading
              as="h1"
              mode="chars"
              text="VELORA"
              delay={0.22}
              stagger={0.05}
              className="font-display text-[clamp(3.9rem,11.5vw,9.2rem)] font-semibold leading-[0.86] tracking-[-0.04em] text-mist"
            />

            <RevealText delay={0.48}>
              <p className="font-display text-[clamp(1.6rem,3.1vw,2.75rem)] font-light tracking-[-0.02em] text-cyan">
                The Living Atlas
              </p>
            </RevealText>

            <RevealText delay={0.62}>
              <p className="text-sm md:text-[15px] text-mist/85 leading-relaxed max-w-md pt-1">
                Enter an interactive expedition across four fictional sanctuaries
                charted on volcanic basalt cliffs, cloud-forest ridges, coral
                lagoons, and thermal alpine plateaus.
              </p>
            </RevealText>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.78, ease: EASE_TITLE }}
              className="flex flex-wrap items-center gap-3.5 pt-3"
            >
              <a
                href="#atlas"
                data-cursor="OPEN"
                className="group inline-flex items-center gap-2.5 bg-coral hover:bg-coral-hover text-midnight-deep px-7 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors"
              >
                Explore the Atlas
                <AnimatedArrow />
              </a>
              <Link
                href="/stays"
                className="group inline-flex items-center gap-2 border border-cyan/50 hover:bg-cyan hover:text-midnight-deep px-7 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan transition-colors"
              >
                Discover Stays
                <AnimatedArrow />
              </Link>
            </motion.div>
          </div>

          {/* Radama-Inspired Horizontal Expedition Timeline Rail */}
          <div className="space-y-4 pt-4">
            <div className="relative hidden lg:block h-px w-full bg-mist/20">
              <motion.div
                className="absolute top-0 left-0 h-[1.5px] bg-coral origin-left"
                animate={{ scaleX: Math.max(0.08, timelineProgress) }}
                transition={{ duration: 0.65, ease: EASE_FILM }}
                style={{ width: "100%" }}
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-start">
              {destinations.map((dest, idx) => {
                const active = idx === heroIdx;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setHeroIdx(idx)}
                    className={`group relative text-left pt-3 cursor-pointer border-t lg:border-t-0 transition-colors ${
                      active ? "border-coral" : "border-mist/20 lg:border-transparent"
                    }`}
                  >
                    <span
                      className={`hidden lg:block absolute -top-[21px] left-0 h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                        active
                          ? "bg-coral border-coral scale-125"
                          : "bg-midnight border-mist/50 group-hover:border-cyan"
                      }`}
                    />
                    <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em]">
                      <span className={active ? "text-coral" : "text-cyan"}>
                        0{idx + 1}
                      </span>
                      <span className="text-slate-mist">
                        {dest.coordinates.lat.toFixed(1)}°
                      </span>
                    </div>
                    <p
                      className={`font-display text-base md:text-lg font-medium mt-0.5 transition-colors ${
                        active ? "text-mist" : "text-mist/60 group-hover:text-mist"
                      }`}
                    >
                      {dest.name}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Minimal vertical scroll cue on desktop */}
            <div className="hidden md:flex justify-center pt-2">
              <a
                href="#atlas"
                aria-label="Scroll to interactive atlas"
                className="flex flex-col items-center gap-2 text-mist/55 hover:text-cyan transition-colors"
              >
                <span className="font-mono text-[8px] uppercase tracking-[0.34em]">
                  Scroll
                </span>
                <motion.span
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="h-3.5 w-3.5 rounded-full border border-current"
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* B. INTERACTIVE DESTINATION ATLAS */}
      <section id="atlas" className="py-24 md:py-32 bg-midnight scroll-mt-16">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <RevealText>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan mb-3">
                  01 // Interactive Geography
                </p>
              </RevealText>
              <SplitHeading
                text="Chart your next coordinate."
                className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist"
              />
            </div>
            <RevealText delay={0.14}>
              <p className="text-sm text-slate-mist max-w-sm leading-relaxed">
                Select any coordinate pin or use the arrow controls to glide
                across terrain telemetry, seasonal windows, and linked stays.
              </p>
            </RevealText>
          </div>

          <SectionReveal>
            <InteractiveWorldAtlas destinations={destinations} rooms={rooms} />
          </SectionReveal>
        </div>
      </section>

      {/* C. DESTINATION PORTALS — ALTERNATING REVEALS & PARALLAX */}
      <section className="bg-midnight-deep">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 pt-24 pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <RevealText>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-coral mb-3">
                02 // Destination Portals
              </p>
            </RevealText>
            <SplitHeading
              text="Four worlds. Zero overlap."
              className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em]"
            />
          </div>
          <Link
            href="/destinations"
            className="group atlas-link font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
          >
            All Destinations <AnimatedArrow />
          </Link>
        </div>

        <div className="space-y-4">
          {destinations.map((dest, idx) => (
            <Link
              key={dest.id}
              href={`/destinations/${dest.slug}`}
              data-cursor="EXPLORE"
              className="group relative block min-h-[60vh] md:min-h-[68vh] w-full overflow-hidden border-y border-cyan/10"
            >
              <ParallaxImage
                offset={34}
                pointerDepth={14}
                className="absolute inset-0 h-full w-full"
              >
                <Image
                  src={dest.heroImage}
                  alt={dest.name}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </ParallaxImage>

              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    idx % 2 === 0
                      ? "linear-gradient(90deg, rgba(7,18,31,0.92) 0%, rgba(7,18,31,0.5) 48%, rgba(7,18,31,0.18) 100%)"
                      : "linear-gradient(270deg, rgba(7,18,31,0.92) 0%, rgba(7,18,31,0.5) 48%, rgba(7,18,31,0.18) 100%)",
                }}
              />

              <div className="relative z-10 mx-auto max-w-[1520px] min-h-[60vh] md:min-h-[68vh] px-5 md:px-10 py-12 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <CoordinateTag
                    lat={dest.coordinates.lat}
                    lng={dest.coordinates.lng}
                    label={`SECTOR 0${idx + 1}`}
                    accent={idx % 2 === 0 ? "cyan" : "coral"}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] border border-mist/25 bg-midnight/50 px-3 py-1 text-mist/85">
                    {dest.bestSeason}
                  </span>
                </div>

                <SectionReveal
                  direction={idx % 2 === 0 ? "left" : "right"}
                  className={`max-w-2xl space-y-4 ${
                    idx % 2 === 1 ? "ml-auto text-right" : ""
                  }`}
                >
                  <h3 className="font-display text-[clamp(3.2rem,8vw,6.8rem)] font-semibold leading-[0.88] tracking-[-0.04em] text-mist group-hover:text-cyan transition-colors duration-300">
                    {dest.name.toUpperCase()}
                  </h3>
                  <p className="text-sm md:text-base text-mist/85 leading-relaxed">
                    {dest.shortDescription}
                  </p>
                  <div
                    className={`flex flex-wrap gap-2 pt-1 ${
                      idx % 2 === 1 ? "justify-end" : ""
                    }`}
                  >
                    {dest.highlights.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[9px] uppercase tracking-[0.16em] bg-ocean/80 border border-cyan/25 px-2.5 py-1 text-cyan"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-2 pt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-coral">
                    Enter Portal <AnimatedArrow />
                  </span>
                </SectionReveal>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D. FIELD EXPERIENCES — DISTINCT DIRECTIONAL IMAGE REVEALS */}
      <section className="py-24 md:py-32 bg-midnight atlas-grid-bg">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <RevealText>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan mb-3">
                  03 // Field Experiences
                </p>
              </RevealText>
              <SplitHeading
                text="Designed for sensation, not schedules."
                className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em]"
              />
            </div>
            <Link
              href="/experiences"
              className="group atlas-link font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
            >
              All Experiences <AnimatedArrow />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {experiences.map((exp, idx) => {
              const spanClass =
                idx === 0
                  ? "md:col-span-7 md:row-span-2 min-h-[420px]"
                  : idx === 1
                  ? "md:col-span-5 min-h-[260px]"
                  : idx === 2
                  ? "md:col-span-5 min-h-[260px]"
                  : "md:col-span-4 min-h-[300px]";

              const direction: "aperture" | "left" | "right" | "bottom" =
                idx === 0
                  ? "aperture"
                  : idx === 1
                  ? "left"
                  : idx === 2
                  ? "right"
                  : "bottom";

              return (
                <ImageReveal
                  key={exp.id}
                  direction={direction}
                  delay={idx * 0.05}
                  cursorLabel="VIEW"
                  className={spanClass}
                >
                  <Link
                    href={`/experiences/${exp.slug}`}
                    className="group relative flex h-full w-full flex-col justify-between overflow-hidden border border-cyan/15 bg-ocean/30 p-6"
                  >
                    <Image
                      src={exp.heroImage}
                      alt={exp.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 55vw"
                      className="object-cover atlas-photo"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight-deep/92 via-midnight/35 to-midnight/25" />

                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className="bg-midnight/80 border border-cyan/35 px-2.5 py-1 text-cyan">
                        {exp.category}
                      </span>
                      <span className="text-mist/75">0{idx + 1}</span>
                    </div>

                    <div className="relative z-10 space-y-2 mt-16">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral">
                        {exp.duration}
                        {exp.priceFromUsd ? ` · est. ${formatCurrency(exp.priceFromUsd)}` : ""}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-medium text-mist group-hover:text-cyan transition-colors">
                        {exp.title}
                      </h3>
                      <p className="text-xs text-mist/75 max-w-md leading-relaxed">
                        {exp.excerpt}
                      </p>
                    </div>
                  </Link>
                </ImageReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. STAYS AS EXPERIENCES — SMOOTH FILTER TRANSITIONS */}
      <section className="py-24 md:py-32 bg-ocean/25 border-t border-cyan/15">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <RevealText>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-coral mb-3">
                  04 // Stays As Experiences
                </p>
              </RevealText>
              <SplitHeading
                text="Where you wake up changes everything."
                className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "pavilion", "villa", "suite", "residence"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStayCategory(cat)}
                  className={`relative px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                    stayCategory === cat
                      ? "bg-cyan border-cyan text-midnight-deep font-medium"
                      : "border-cyan/25 text-mist/80 hover:border-cyan hover:text-cyan"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            <div className="divide-y divide-cyan/15 border-y border-cyan/15">
              {filteredStays.map((room, idx) => {
                const dest = destinations.find((d) => d.id === room.destinationId);
                return (
                  <motion.div
                    layout
                    key={room.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE_TITLE }}
                    className="group grid grid-cols-1 lg:grid-cols-12 gap-8 py-9 items-center"
                  >
                    <div className="lg:col-span-5">
                      <Link
                        href={`/stays/${room.slug}`}
                        data-cursor="VIEW"
                        className="relative block aspect-[16/10] w-full overflow-hidden border border-cyan/15"
                      >
                        <Image
                          src={room.heroImage}
                          alt={room.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover atlas-photo"
                        />
                      </Link>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                        <span className="text-coral">0{idx + 1}</span>
                        <span className="text-cyan">{dest?.name ?? "Atlas"}</span>
                        <span className="text-slate-mist">{room.category}</span>
                        <span className="text-slate-mist">{room.areaSqm} m²</span>
                      </div>
                      <h3 className="font-display text-3xl md:text-4xl font-medium tracking-[-0.02em] text-mist group-hover:text-cyan transition-colors">
                        <Link href={`/stays/${room.slug}`}>{room.name}</Link>
                      </h3>
                      <p className="text-sm text-mist/75 leading-relaxed">
                        {room.tagline}
                      </p>
                      <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-mist pt-1">
                        <Users className="h-3.5 w-3.5 text-cyan" />
                        Up to {room.maxGuests} travelers · {room.viewType}
                      </p>
                    </div>

                    <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between gap-4">
                      <div className="lg:text-right">
                        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-mist">
                          Est. demo rate
                        </p>
                        <p className="font-display text-2xl font-medium text-mist">
                          {formatCurrency(room.baseNightlyUsd)}
                        </p>
                      </div>
                      <MagneticButton
                        onClick={() =>
                          openBookingDrawer({
                            destinationId: room.destinationId,
                            roomTypeId: room.id,
                          })
                        }
                        className="bg-coral hover:bg-coral-hover text-midnight-deep px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
                      >
                        Book
                      </MagneticButton>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>

          <div className="flex justify-end">
            <Link
              href="/stays"
              className="group atlas-link font-mono text-[11px] uppercase tracking-[0.22em] text-cyan"
            >
              View All Concept Stays ({rooms.length}) <AnimatedArrow />
            </Link>
          </div>
        </div>
      </section>

      {/* Field Journal */}
      <section className="py-20 bg-midnight">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan mb-2">
                05 // Field Journal
              </p>
              <SplitHeading
                text="Dispatches from the horizon"
                className="font-display text-3xl md:text-4xl font-semibold tracking-[-0.02em]"
              />
            </div>
            <Link
              href="/journal"
              className="group atlas-link font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
            >
              All Stories <AnimatedArrow />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {journal.map((art, idx) => (
              <ImageReveal
                key={art.id}
                direction={idx === 1 ? "aperture" : "bottom"}
                delay={idx * 0.06}
                cursorLabel="READ"
              >
                <Link
                  href={`/journal/${art.slug}`}
                  className="group block border border-cyan/15 bg-ocean/20 hover:border-cyan/50 transition-colors"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={art.heroImage}
                      alt={art.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover atlas-photo"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                      {art.category} · {art.readTime}
                    </p>
                    <h3 className="font-display text-xl font-medium leading-snug text-mist group-hover:text-cyan transition-colors">
                      {art.title}
                    </h3>
                  </div>
                </Link>
              </ImageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* F. CLOSING HORIZON — SCROLL-EXPANDING BACKDROP */}
      <section className="relative min-h-[84vh] w-full flex items-center justify-center overflow-hidden bg-midnight-deep">
        <ParallaxImage
          offset={28}
          pointerDepth={12}
          className="absolute inset-0 h-full w-full"
        >
          <Image
            src="/images/closing-escape.jpg"
            alt="Twilight expedition landscape"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </ParallaxImage>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,18,31,0.72) 0%, rgba(16,44,58,0.54) 50%, rgba(4,11,20,0.92) 100%)",
          }}
        />
        <TopoContours className="absolute inset-0 w-full h-full opacity-55" />

        <div className="relative z-10 max-w-4xl mx-auto px-5 text-center space-y-7">
          <RevealText>
            <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-cyan">
              VELORA // End of Coordinates
            </p>
          </RevealText>
          <SplitHeading
            text="GO BEYOND THE ORDINARY."
            className="font-display text-[clamp(2.8rem,7vw,6.2rem)] font-semibold leading-[0.94] tracking-[-0.04em] text-mist"
          />
          <RevealText delay={0.18}>
            <p className="text-sm md:text-base text-mist/80 max-w-lg mx-auto leading-relaxed">
              Explore fictional concept sanctuaries, inspect simulated demo dates,
              or submit an expedition request.
            </p>
          </RevealText>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <MagneticButton
              onClick={() => openBookingDrawer()}
              className="group inline-flex items-center gap-2.5 bg-coral hover:bg-coral-hover text-midnight-deep px-8 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.22em] transition-colors cursor-pointer"
            >
              Book an Expedition
              <AnimatedArrow />
            </MagneticButton>
            <Link
              href="/destinations"
              className="group inline-flex items-center gap-2 border border-cyan/55 hover:bg-cyan hover:text-midnight-deep px-8 py-4 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan transition-colors"
            >
              Explore All Coordinates
              <AnimatedArrow />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
