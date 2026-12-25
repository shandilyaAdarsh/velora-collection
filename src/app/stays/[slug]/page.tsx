import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { SpatialStudyLazy } from "@/components/three/SpatialStudyLazy";
import { ReserveRoomButton } from "@/components/stays/ReserveRoomButton";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StayDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const room = db.roomTypes.find((r) => r.slug === slug);
  if (!room) notFound();

  const destination = db.destinations.find((d) => d.id === room.destinationId);
  const property = db.properties.find((p) => p.id === room.propertyId);
  const related = db.roomTypes.filter((r) => r.id !== room.id).slice(0, 3);

  return (
    <div className="bg-midnight text-mist">
      <section className="relative h-[76vh] min-h-[520px] flex items-end overflow-hidden bg-midnight-deep">
        <Image
          src={room.heroImage}
          alt={room.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/35 to-midnight/40" />
        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-5 md:px-10 pb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan">
              {destination?.name} · {property?.name} · {room.category}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.03em] leading-[0.95]">
              {room.name}
            </h1>
            <p className="text-lg text-mist/85 max-w-2xl font-light">{room.tagline}</p>
          </div>
          <div className="shrink-0 space-y-2.5 lg:text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
              Estimated Nightly Rate (Demo)
            </p>
            <p className="font-display text-4xl font-semibold">{formatCurrency(room.baseNightlyUsd)}</p>
            <ReserveRoomButton destinationId={room.destinationId} roomTypeId={room.id} />
          </div>
        </div>
      </section>

      <section className="border-y border-cyan/15 bg-midnight-deep">
        <div className="mx-auto max-w-[1520px] px-5 md:px-10 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 font-mono text-[11px] uppercase tracking-[0.16em]">
          <div><span className="block text-[9px] text-slate-mist mb-1">Footprint</span>{room.areaSqm} m²</div>
          <div><span className="block text-[9px] text-slate-mist mb-1">Capacity</span>Up to {room.maxGuests} Travelers</div>
          <div><span className="block text-[9px] text-slate-mist mb-1">Layout</span>{room.bedrooms} Bed · {room.bathrooms} Bath</div>
          <div><span className="block text-[9px] text-slate-mist mb-1">Horizon</span>{room.viewType}</div>
        </div>
      </section>

      <section className="py-20 mx-auto max-w-[1520px] px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan">
            Atmosphere & Setting
          </p>
          <p className="font-display text-3xl md:text-4xl font-medium leading-snug">
            {room.editorialDescription}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {room.gallery.slice(1).map((img, i) => (
              <div key={img} className="relative aspect-[16/10] overflow-hidden border border-cyan/15">
                <Image
                  src={img}
                  alt={`${room.name} view ${i + 2}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 35vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-cyan/15 bg-ocean/25 p-7 space-y-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan">
              Key Inclusions
            </h2>
            <ul className="divide-y divide-cyan/15 text-sm text-mist/85">
              {room.amenities.map((a) => (
                <li key={a} className="py-3">{a}</li>
              ))}
            </ul>
          </div>
          <div className="border border-coral/30 bg-midnight-deep p-7 space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-coral">
              Simulated Demo Inventory
            </p>
            <p className="text-xs text-slate-mist leading-relaxed">
              Rates shown are estimated concept figures. Use the booking drawer to
              check simulated date availability and log a demo request.
            </p>
            <ReserveRoomButton destinationId={room.destinationId} roomTypeId={room.id} fullWidth />
          </div>
        </aside>
      </section>

      <section className="py-10 mx-auto max-w-[1520px] px-5 md:px-10">
        <SpatialStudyLazy title={room.name} />
      </section>

      <section className="py-20 mx-auto max-w-[1520px] px-5 md:px-10 space-y-8">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Nearby Coordinates</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((r) => (
            <Link key={r.id} href={`/stays/${r.slug}`} className="group block border border-cyan/15 bg-ocean/20 hover:border-cyan transition-colors">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={r.heroImage} alt={r.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover atlas-photo" />
              </div>
              <div className="p-5 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
                  est. {formatCurrency(r.baseNightlyUsd)} / night
                </p>
                <h3 className="font-display text-xl font-medium group-hover:text-cyan transition-colors">{r.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
