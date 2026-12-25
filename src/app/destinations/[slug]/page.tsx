import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { readDb } from "@/lib/db";
import { SpatialStudyLazy } from "@/components/three/SpatialStudyLazy";
import { CoordinateTag } from "@/components/motion/AtlasMotion";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const dest = db.destinations.find((d) => d.slug === slug);
  if (!dest) notFound();

  const properties = db.properties.filter((p) => p.destinationId === dest.id);
  const rooms = db.roomTypes.filter((r) => r.destinationId === dest.id);
  const experiences = db.experiences.filter((e) => e.destinationId === dest.id);

  return (
    <div className="bg-midnight text-mist">
      <section className="relative h-[76vh] min-h-[520px] flex items-end overflow-hidden bg-midnight-deep">
        <Image
          src={dest.heroImage}
          alt={dest.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/45 to-midnight/40" />
        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-5 md:px-10 pb-14 space-y-4">
          <CoordinateTag
            lat={dest.coordinates.lat}
            lng={dest.coordinates.lng}
            label={dest.regionLabel}
            accent="coral"
          />
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.04em] leading-[0.9]">
            {dest.name.toUpperCase()}
          </h1>
          <p className="text-lg md:text-xl text-cyan max-w-2xl font-light">
            {dest.headline}
          </p>
        </div>
      </section>

      {/* Telemetry bar */}
      <section className="border-y border-cyan/15 bg-midnight-deep">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 font-mono text-[11px]">
          <div><span className="block text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">Terrain</span>{dest.elevationOrSetting}</div>
          <div><span className="block text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">Climate</span>{dest.climate.split(",")[0]}</div>
          <div><span className="block text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">Optimal Window</span>{dest.bestSeason}</div>
          <div><span className="block text-[9px] uppercase tracking-[0.2em] text-slate-mist mb-1">Status</span><span className="text-coral">Fictional Concept</span></div>
        </div>
      </section>

      <section className="py-20 mx-auto max-w-[1520px] px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan">
            Field Notes
          </p>
          <p className="font-display text-3xl md:text-4xl font-medium leading-snug text-mist">
            {dest.shortDescription}
          </p>
          <p className="text-sm md:text-base text-slate-mist leading-[1.82]">
            {dest.editorialBody}
          </p>
          <div className="pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-coral mb-3">
              Signature Highlights
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-mist/85">
              {dest.highlights.map((h) => (
                <li key={h} className="border-l-2 border-cyan/50 pl-4 py-1">
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="lg:col-span-5 relative aspect-[4/5] overflow-hidden border border-cyan/15">
          <Image
            src={dest.secondaryImage}
            alt={`${dest.name} environment`}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* On-Demand Lightweight 3D Spatial Study */}
      <section className="py-12 mx-auto max-w-[1520px] px-5 md:px-10">
        <SpatialStudyLazy title={properties[0]?.name ?? `${dest.name} Sanctuary`} />
      </section>

      {/* Stays in destination */}
      <section className="py-20 mx-auto max-w-[1520px] px-5 md:px-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan mb-2">
              Available Concept Stays
            </p>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em]">
              Stay inside {dest.name}
            </h2>
          </div>
          <Link href="/booking" className="atlas-link font-mono text-[11px] uppercase tracking-[0.2em] text-coral">
            Check Demo Dates <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {rooms.map((room) => (
            <Link
              key={room.id}
              href={`/stays/${room.slug}`}
              className="group block border border-cyan/15 bg-ocean/25 hover:border-cyan transition-colors"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={room.heroImage}
                  alt={room.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover atlas-photo"
                />
              </div>
              <div className="p-6 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-cyan">{room.category} · {room.areaSqm} m²</span>
                  <span className="text-coral">est. {formatCurrency(room.baseNightlyUsd)}/nt</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-medium group-hover:text-cyan transition-colors">
                  {room.name}
                </h3>
                <p className="text-sm text-slate-mist">{room.tagline}</p>
              </div>
            </Link>
          ))}
        </div>

        {experiences.length > 0 && (
          <div className="pt-14 border-t border-cyan/15 space-y-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan">
              Local Experiences
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experiences.map((exp) => (
                <Link
                  key={exp.id}
                  href={`/experiences/${exp.slug}`}
                  className="group flex flex-col sm:flex-row gap-5 border border-cyan/15 bg-midnight-deep p-4 hover:border-cyan transition-colors"
                >
                  <div className="relative h-28 w-full sm:w-40 shrink-0 overflow-hidden">
                    <Image src={exp.heroImage} alt={exp.title} fill sizes="160px" className="object-cover" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-coral">
                      {exp.category} · {exp.duration}
                    </p>
                    <h3 className="font-display text-xl font-medium group-hover:text-cyan transition-colors">{exp.title}</h3>
                    <p className="text-xs text-slate-mist">{exp.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
