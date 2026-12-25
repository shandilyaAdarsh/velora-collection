"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Box, X } from "lucide-react";

const LazyPavilion = dynamic(
  () => import("./LightPavilionScene").then((m) => m.LightPavilionScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] w-full bg-midnight-deep border border-cyan/20 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">
        Loading on-demand 3D spatial study…
      </div>
    ),
  }
);

/**
 * Demand-loaded 3D Spatial Study trigger.
 * Keeps zero WebGL contexts active until the visitor intentionally launches it,
 * and unmounts cleanly to free GPU memory when closed or hidden.
 */
export function SpatialStudyLazy({ title }: { title: string }) {
  const [launched, setLaunched] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!launched || !ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [launched]);

  return (
    <div ref={ref} className="w-full">
      {!launched ? (
        <div className="border border-cyan/20 bg-ocean/35 atlas-grid-bg p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan inline-flex items-center gap-2">
              <Box className="h-3.5 w-3.5 text-coral" /> Optional On-Demand 3D View
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-mist">
              Inspect {title} in spatial 3D
            </h3>
            <p className="text-sm text-slate-mist leading-relaxed">
              Rendered strictly on demand to keep browsing fast and battery-friendly.
              Loads only when launched.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLaunched(true)}
            className="shrink-0 bg-cyan hover:bg-mist text-midnight-deep px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            Launch 3D Study
          </button>
        </div>
      ) : (
        <div className="relative">
          <button
            type="button"
            onClick={() => setLaunched(false)}
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 bg-midnight/90 border border-cyan/35 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist hover:border-coral hover:text-coral cursor-pointer"
          >
            <X className="h-3.5 w-3.5" /> Close 3D
          </button>
          <LazyPavilion title={title} active={visible} />
        </div>
      )}
    </div>
  );
}
