import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { readDb } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const exp = db.experiences.find((e) => e.slug === slug);
  if (!exp) notFound();
  const dest = db.destinations.find((d) => d.id === exp.destinationId);

  return (
    <div className="bg-ivory text-charcoal">
      <section className="relative h-[74vh] min-h-[500px] flex items-end bg-forest-deep text-ivory overflow-hidden">
        <img
          src={exp.heroImage}
          alt={exp.title}
          className="absolute inset-0 h-full w-full object-cover atlas-photo"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/25 to-forest-deep/35" />
        <div className="relative z-10 mx-auto w-full max-w-[1480px] px-6 md:px-12 pb-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-gold mb-3">
            {exp.category} {dest ? `· ${dest.name}` : ""} · {exp.duration}
          </p>
          <h1 className="font-serif text-5xl md:text-7xl font-light">{exp.title}</h1>
        </div>
      </section>

      <section className="py-24 mx-auto max-w-[1160px] px-6 md:px-12 space-y-12">
        <p className="font-serif text-3xl md:text-4xl font-light text-forest leading-snug">
          {exp.excerpt}
        </p>
        <p className="text-[15px] text-charcoal/80 leading-[1.85] max-w-3xl">
          {exp.editorialBody}
        </p>
        {exp.gallery.length > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            {exp.gallery.slice(1).map((img) => (
              <div key={img} className="relative aspect-[16/10] overflow-hidden border border-cyan/15">
                <img src={img} alt={exp.title} className="h-full w-full object-cover atlas-photo" loading="lazy" />
              </div>
            ))}
          </div>
        )}
        <div className="pt-8 border-t border-charcoal/12 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              Estimated Private Arrangement
            </p>
            <p className="font-serif text-3xl text-forest mt-1">
              {exp.priceFromUsd ? `From ${formatCurrency(exp.priceFromUsd)} per guest` : "By Private Request"}
            </p>
          </div>
          <Link
            href="/enquire"
            className="inline-flex items-center gap-2 bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-forest-soft transition-colors"
          >
            Arrange With Concierge <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
