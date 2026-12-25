import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const metadata = {
  title: "Dining",
  description: "Ember-driven seasonal cuisine, cellar rituals, and quiet candlelit coastal tables.",
};

export default function DiningPage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12 space-y-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
              Culinary Philosophy
            </p>
            <DisplayHeading
              as="h1"
              className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist leading-[1.03]"
            >
              Ember, harvest, stoneware, and slow evening light.
            </DisplayHeading>
          </div>
          <p className="lg:col-span-5 text-sm md:text-base text-charcoal/75 leading-relaxed font-light">
            Our fictional dining rooms honor micro-seasons over theatrical menus:
            wild mountain herbs, coastal olive-wood fires, handmade matte ceramics,
            and natural cellar pairings poured softly by candlelight.
          </p>
        </div>

        <div className="relative aspect-[21/9] overflow-hidden border border-cyan/15">
          <img
            src="/images/exp-dining.jpg"
            alt="Velora seasonal dining table"
            className="h-full w-full object-cover atlas-photo"
            loading="lazy"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bronze">
              Signature Concept Tables
            </p>
            <div className="divide-y divide-charcoal/12 border-y border-charcoal/12">
              {[
                { name: "The Hearth & Sea Table", loc: "Solmara", desc: "Seven-course coastal tasting shaped by olive wood smoke." },
                { name: "Canopy Tea & Root House", loc: "Kaelen", desc: "Foraged highland greens, smoked broths, and morning oolong rituals." },
                { name: "Tide Sandbar Supper", loc: "Veyra", desc: "Barefoot dusk seating illuminated exclusively by bronze lanterns." },
                { name: "Granite Cellar Salon", loc: "Orenna", desc: "High-altitude vintages, cultured butter, and wood-fired alpine fare." },
              ].map((table) => (
                <div key={table.name} className="py-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-serif text-2xl md:text-3xl font-light text-forest">
                      {table.name}
                    </h2>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                      {table.loc}
                    </span>
                  </div>
                  <p className="text-sm text-charcoal/72 mt-1.5">{table.desc}</p>
                </div>
              ))}
            </div>
            <Link
              href="/enquire"
              className="inline-flex items-center gap-2 bg-forest text-ivory px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.22em] hover:bg-forest-soft transition-colors"
            >
              Enquire for Private Dining <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/5] overflow-hidden border border-cyan/15">
            <img
              src="/images/dining-cellar.jpg"
              alt="Intimate warm-lit architectural dining room"
              className="h-full w-full object-cover atlas-photo"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
