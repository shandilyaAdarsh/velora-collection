import Link from "next/link";
import { readDb } from "@/lib/db";
import { DisplayHeading } from "@/components/motion/AtlasMotion";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Experiences",
  description: "Spa, fine dining, private charters, nature excursions, architecture studies, and wellness retreats.",
};

export default function ExperiencesPage() {
  const db = readDb();

  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12">
        <div className="max-w-3xl mb-20">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
            Experiences · Quiet Rituals
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist leading-[1.03]"
          >
            Unhurried encounters with place, element, and craft.
          </DisplayHeading>
        </div>

        <div className="space-y-24">
          {db.experiences.map((exp, idx) => (
            <div
              key={exp.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
            >
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <Link href={`/experiences/${exp.slug}`} className="block relative aspect-[4/3] overflow-hidden border border-cyan/15">
                  <img src={exp.heroImage} alt={exp.title} className="h-full w-full object-cover atlas-photo" loading="lazy" />
                </Link>
              </div>
              <div className={`lg:col-span-6 space-y-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-bronze">
                  0{idx + 1} · {exp.category} · {exp.duration}
                </p>
                <h2 className="font-serif text-4xl md:text-5xl font-light text-forest">
                  <Link href={`/experiences/${exp.slug}`} className="hover:text-bronze transition-colors">
                    {exp.title}
                  </Link>
                </h2>
                <p className="text-sm text-charcoal/75 leading-[1.8]">
                  {exp.editorialBody}
                </p>
                {exp.priceFromUsd && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-forest">
                    Est. from {formatCurrency(exp.priceFromUsd)} per guest (demo)
                  </p>
                )}
                <Link
                  href={`/experiences/${exp.slug}`}
                  className="inline-block border border-forest px-6 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-forest hover:bg-forest hover:text-ivory transition-colors"
                >
                  Discover Ritual
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
