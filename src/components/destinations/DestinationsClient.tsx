"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { Destination, RoomType } from "@/lib/types";
import { InteractiveWorldAtlas } from "@/components/atlas/InteractiveWorldAtlas";
import { CoordinateTag, DisplayHeading } from "@/components/motion/AtlasMotion";

export function DestinationsClient({
  destinations,
  rooms = [],
}: {
  destinations: Destination[];
  rooms?: RoomType[];
}) {
  return (
    <div className="bg-midnight text-mist pt-28 pb-24">
      <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-16">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan">
            Destinations // Fictional Concept Atlas
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist"
          >
            Four coordinates across earth, water, and altitude.
          </DisplayHeading>
          <p className="text-sm md:text-base text-slate-mist leading-relaxed">
            Every location below is a fictional concept sanctuary — representing no
            real-world hotel ownership or operating address.
          </p>
        </div>

        {/* Fast Custom SVG Vector World Atlas — zero WebGL overhead */}
        <InteractiveWorldAtlas destinations={destinations} rooms={rooms} />

        {/* Destination Dossier List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          {destinations.map((dest, idx) => (
            <Link
              key={dest.id}
              href={`/destinations/${dest.slug}`}
              className="group relative flex flex-col justify-between overflow-hidden border border-cyan/15 bg-ocean/25 min-h-[400px]"
            >
              <Image
                src={dest.heroImage}
                alt={dest.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover atlas-photo"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight-deep/95 via-midnight/45 to-midnight/25" />

              <div className="relative z-10 p-6 flex items-center justify-between">
                <CoordinateTag
                  lat={dest.coordinates.lat}
                  lng={dest.coordinates.lng}
                  label={`0${idx + 1}`}
                  accent={idx % 2 === 0 ? "cyan" : "coral"}
                />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] border border-cyan/30 bg-midnight/75 px-2.5 py-1 text-cyan">
                  {dest.bestSeason}
                </span>
              </div>

              <div className="relative z-10 p-6 space-y-3">
                <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-mist group-hover:text-cyan transition-colors">
                  {dest.name}
                </h2>
                <p className="text-sm text-mist/80 max-w-md leading-relaxed">
                  {dest.shortDescription}
                </p>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-coral pt-1">
                  Enter Dossier <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
