"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { usePathname } from "next/navigation";
import {
  DURATION,
  EASE_FILM,
  EASE_MASK,
  EASE_TITLE,
  EASE_UI,
  SPRING_CURSOR,
  SPRING_MAGNET,
  VIEWPORT_ONCE,
} from "@/lib/motion-config";

/** Helper hook to detect fine desktop pointer (never activates cursor/magnet on touch). */
function useIsDesktopPointer(): boolean {
  const [isFine, setIsFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsFine(mq.matches && !reduce.matches);
    update();
    mq.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);
  return isFine;
}

/**
 * 1. RevealText — Mask-based vertical line reveal for eyebrows, metadata, and paragraphs.
 */
export function RevealText({
  children,
  className = "",
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y, opacity: 0.01 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: DURATION.medium, delay, ease: EASE_TITLE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 2. SplitHeading — Editorial word-by-word or char-by-char display title reveal.
 * Defaults to word splitting so headings remain crisp, readable, and never clipped.
 */
export function SplitHeading({
  text,
  as = "h2",
  mode = "words",
  className = "",
  delay = 0,
  stagger = 0.045,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  mode?: "words" | "chars";
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const Tag = as;
  const units = mode === "chars" ? text.split("") : text.split(" ");

  return (
    <Tag className={className} aria-label={text}>
      {units.map((unit, idx) => (
        <span
          key={`${unit}-${idx}`}
          className={`inline-block align-baseline ${
            mode === "words" ? "mr-[0.26em]" : ""
          }`}
          aria-hidden="true"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: mode === "chars" ? 28 : 22, opacity: 0.01 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{
              duration: mode === "chars" ? 0.58 : DURATION.cinematic * 0.78,
              delay: delay + Math.min(idx * stagger, 0.42),
              ease: EASE_TITLE,
            }}
          >
            {unit === " " ? "\u00A0" : unit}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * 3. ImageReveal — Contextual cinematic clip-path masking + gentle camera settle.
 * Supports distinct reveal directions: "bottom", "left", "right", "aperture".
 */
export function ImageReveal({
  children,
  direction = "bottom",
  className = "",
  delay = 0,
  cursorLabel,
}: {
  children: React.ReactNode;
  direction?: "bottom" | "left" | "right" | "aperture";
  className?: string;
  delay?: number;
  cursorLabel?: string;
}) {
  const initialClip =
    direction === "left"
      ? "inset(0% 100% 0% 0%)"
      : direction === "right"
      ? "inset(0% 0% 0% 100%)"
      : direction === "aperture"
      ? "circle(18% at 50% 50%)"
      : "inset(100% 0% 0% 0%)";

  const finalClip =
    direction === "aperture"
      ? "circle(78% at 50% 50%)"
      : "inset(0% 0% 0% 0%)";

  return (
    <motion.div
      data-cursor={cursorLabel}
      initial={{ clipPath: initialClip, opacity: 0.85 }}
      whileInView={{ clipPath: finalClip, opacity: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.cinematic, delay, ease: EASE_MASK }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        className="h-full w-full will-change-transform"
        initial={{ scale: 1.07 }}
        whileInView={{ scale: 1.0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: DURATION.camera, delay, ease: EASE_FILM }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * 4. ParallaxImage — Scroll-driven camera pan + optional subtle pointer depth on desktop.
 * Uses MotionValues directly so zero React re-renders occur during pointer movement.
 */
export function ParallaxImage({
  children,
  className = "",
  offset = 36,
  pointerDepth = 10,
  cursorLabel,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
  pointerDepth?: number;
  cursorLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktopPointer();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.08]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, SPRING_CURSOR);
  const py = useSpring(rawY, SPRING_CURSOR);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * -pointerDepth);
    rawY.set(ny * -pointerDepth);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={ref}
      data-cursor={cursorLabel}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        style={{ y: scrollY, scale }}
        className="h-full w-full will-change-transform"
      >
        <motion.div
          style={isDesktop ? { x: px, y: py } : undefined}
          className="h-full w-full will-change-transform"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * 5. MagneticButton — Tactile magnetic pull on desktop only; zero React re-renders.
 */
export function MagneticButton({
  children,
  className = "",
  onClick,
  type = "button",
  disabled,
  ariaLabel,
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const isDesktop = useIsDesktopPointer();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_MAGNET);
  const y = useSpring(rawY, SPRING_MAGNET);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDesktop || disabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    rawX.set((e.clientX - (r.left + r.width / 2)) * strength);
    rawY.set((e.clientY - (r.top + r.height / 2)) * strength);
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      whileTap={{ scale: 0.97 }}
      style={isDesktop ? { x, y } : undefined}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/**
 * 6. AnimatedArrow — Tactile directional arrow glide for CTAs & links.
 */
export function AnimatedArrow({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <span className="relative inline-flex overflow-hidden items-center justify-center">
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`${className} transition-transform duration-300 group-hover:translate-x-full`}
        aria-hidden="true"
      >
        <path
          d="M2.5 8h11m0 0L9 3.5M13.5 8 9 12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`${className} absolute -translate-x-full transition-transform duration-300 group-hover:translate-x-0`}
        aria-hidden="true"
      >
        <path
          d="M2.5 8h11m0 0L9 3.5M13.5 8 9 12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
    </span>
  );
}

/**
 * 7. DestinationTransition — Coordinated image + title transition container.
 */
export function DestinationTransition({
  id,
  children,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ opacity: 0, y: 12, clipPath: "inset(0% 0% 8% 0%)" }}
        animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
        exit={{ opacity: 0, y: -10, clipPath: "inset(8% 0% 0% 0%)" }}
        transition={{ duration: 0.42, ease: EASE_TITLE }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * 8. SectionReveal — Subtle directional entrance for whole editorial blocks.
 */
export function SectionReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right";
}) {
  const initial =
    direction === "left"
      ? { opacity: 0, x: -24 }
      : direction === "right"
      ? { opacity: 0, x: 24 }
      : { opacity: 0, y: 22 };

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.cinematic * 0.72, delay, ease: EASE_FILM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 9. CustomCursor — Refined desktop-only contextual pointer follower.
 * Uses pure MotionValues + single document listener — zero React state on mousemove.
 * Displays contextual pill ("EXPLORE", "VIEW", etc.) over elements with [data-cursor].
 */
export function CustomCursor() {
  const isDesktop = useIsDesktopPointer();
  const [label, setLabel] = useState<string | null>(null);
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, SPRING_CURSOR);
  const y = useSpring(rawY, SPRING_CURSOR);

  useEffect(() => {
    if (!isDesktop) return;

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!active) setActive(true);
    };

    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const cursorEl = target.closest("[data-cursor]") as HTMLElement | null;
      const next = cursorEl?.dataset.cursor ?? null;
      setLabel((prev) => (prev === next ? prev : next));
    };

    const onLeave = () => setActive(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [isDesktop, active, rawX, rawY]);

  if (!isDesktop) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      animate={{
        opacity: active ? 1 : 0,
        scale: label ? 1 : 0.42,
      }}
      transition={{ duration: 0.22, ease: EASE_UI }}
      className="pointer-events-none fixed top-0 left-0 z-[150] flex items-center justify-center rounded-full border border-cyan/75 bg-midnight/80 backdrop-blur-sm"
    >
      <div
        className={`flex items-center justify-center transition-all duration-200 ${
          label ? "h-16 w-16" : "h-7 w-7"
        }`}
      >
        {label ? (
          <span className="font-mono text-[8px] font-medium uppercase tracking-[0.22em] text-cyan">
            {label}
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
        )}
      </div>
    </motion.div>
  );
}

/**
 * 10. PageTransition — Subtle fast route settle with thin top brand accent wipe.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="relative">
      <motion.div
        key={`bar-${pathname}`}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease: EASE_FILM }}
        className="pointer-events-none fixed top-0 left-0 right-0 z-[110] h-[2px] origin-left bg-gradient-to-r from-cyan via-coral to-cyan"
      />
      <motion.div
        key={pathname}
        initial={{ opacity: 0.92, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_FILM }}
      >
        {children}
      </motion.div>
    </div>
  );
}
