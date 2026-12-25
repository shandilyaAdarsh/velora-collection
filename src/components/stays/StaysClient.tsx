"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Users } from "lucide-react";
import type { Destination, RoomType } from "@/lib/types";
import { DisplayHeading } from "@/components/motion/AtlasMotion";
import { useVelora } from "@/components/providers/Providers";
import { formatCurrency } from "@/lib/utils";

export function StaysClient({
  rooms,
  destinations,
}: {
  rooms: RoomType[];
  destinations: Destination[];
}) {
  const { openBookingDrawer } = useVelora();
  const [category, setCategory] = useState("all");
  const [destinationId, setDestinationId] = useState("all");
  const [minGuests, setMinGuests] = useState(1);

  const filtered = useMemo(
    () =>
      rooms.filter((r) => {
        if (category !== "all" && r.category !== category) return false;
        if (destinationId !== "all" && r.destinationId !== destinationId) return false;
        if (r.maxGuests < minGuests) return false;
        return true;
      }),
    [rooms, category, destinationId, minGuests]
  );

  return (
    <div className="bg-midnight text-mist pt-28 pb-24">
      <div className="mx-auto max-w-[1520px] px-5 md:px-10 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan">
            Stays // Experience-Led Quarters
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em]"
          >
            Stays shaped by climate, view, and atmosphere.
          </DisplayHeading>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral">
            Simulated demo inventory · Estimated nightly rates
          </p>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-end justify-between gap-5 py-5 border-y border-cyan/15">
          <div className="flex flex-wrap gap-2">
            {["all", "pavilion", "villa", "suite", "residence"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-cyan border-cyan text-midnight-deep font-medium"
                    : "border-cyan/25 text-mist/80 hover:border-cyan hover:text-cyan"
                }`}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-5 items-center">
            <div>
              <label className="block font-mono text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">
                Coordinate
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="border border-cyan/25 bg-midnight-deep px-3 py-1.5 text-sm text-mist focus:border-cyan focus:outline-none"
              >
                <option value="all">All Locations</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">
                Travelers
              </label>
              <select
                value={minGuests}
                onChange={(e) => setMinGuests(Number(e.target.value))}
                className="border border-cyan/25 bg-midnight-deep px-3 py-1.5 text-sm text-mist focus:border-cyan focus:outline-none"
              >
                {[1, 2, 3, 4, 6].map((g) => (
                  <option key={g} value={g}>{g}+ Guests</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stays */}
        {filtered.length === 0 ? (
          <p className="font-display text-2xl text-slate-mist py-16 text-center">
            No stays match this filter combination.
          </p>
        ) : (
          <div className="divide-y divide-cyan/15 border-b border-cyan/15">
            {filtered.map((room, idx) => {
              const dest = destinations.find((d) => d.id === room.destinationId);
              return (
                <article
                  key={room.id}
                  className="group grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 items-center"
                >
                  <div className="lg:col-span-5">
                    <Link
                      href={`/stays/${room.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden border border-cyan/15"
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
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
                      0{idx + 1} · {dest?.name} · {room.category} · {room.areaSqm} m²
                    </p>
                    <h2 className="font-display text-3xl md:text-4xl font-medium group-hover:text-cyan transition-colors">
                      <Link href={`/stays/${room.slug}`}>{room.name}</Link>
                    </h2>
                    <p className="text-sm text-mist/75 leading-relaxed">{room.tagline}</p>
                    <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-mist">
                      <Users className="h-3.5 w-3.5 text-cyan" />
                      Max {room.maxGuests} · {room.bedrooms} bed · {room.viewType}
                    </p>
                  </div>
                  <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between gap-4">
                    <div className="lg:text-right">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-slate-mist">
                        Est. / Night
                      </span>
                      <span className="font-display text-2xl font-medium text-mist">
                        {formatCurrency(room.baseNightlyUsd)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openBookingDrawer({
                            destinationId: room.destinationId,
                            roomTypeId: room.id,
                          })
                        }
                        className="bg-coral hover:bg-coral-hover text-midnight-deep px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] cursor-pointer"
                      >
                        Book
                      </button>
                      <Link
                        href={`/stays/${room.slug}`}
                        aria-label={`Inspect ${room.name}`}
                        className="h-9 w-9 border border-cyan/30 flex items-center justify-center text-cyan hover:bg-cyan hover:text-midnight-deep transition-colors"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
