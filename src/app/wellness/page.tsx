import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const metadata = {
  title: "Wellness & Spa",
  description: "Thermal stone bathhouses, botanical bodywork, somatic breathwork, and restorative silence.",
};

export default function WellnessPage() {
  return (
    <div className="bg-forest-deep text-ivory pt-32 pb-28">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12 space-y-24">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-gold mb-4">
            Wellness & Thermal Architecture
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.03]"
          >
            Still water, warm stone, and the quiet rhythm of breath.
          </DisplayHeading>
          <p className="text-sm md:text-base text-ivory/75 mt-6 leading-relaxed font-light">
            Our wellness sanctuaries draw from centuries-old bathing cultures —
            pairing geothermal granite pools, cedar dry saunas, cold mountain
            plunges, and unhurried botanical bodywork.
          </p>
        </div>

        <div className="relative aspect-[21/9] overflow-hidden border border-cyan/15">
          <img
            src="/images/exp-wellness.jpg"
            alt="Velora thermal wellness sanctuary"
            className="h-full w-full object-cover atlas-photo"
            loading="lazy"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              title: "Thermal Circuit",
              img: "/images/exp-spa.jpg",
              copy: "Contrast immersion across mineral basins heated from 38°C to crisp 10°C alpine plunges.",
            },
            {
              title: "Botanical Bodywork",
              img: "/images/dest-kaelen.jpg",
              copy: "Long rhythmic rituals using cold-pressed hinoki, wild rosemary, and warm basalt stones.",
            },
            {
              title: "Restorative Stillness",
              img: "/images/dest-orenna.jpg",
              copy: "Guided breathwork, dusk acoustic sessions, and quiet tea ceremonies overlooking mist.",
            },
          ].map((item) => (
            <div key={item.title} className="space-y-4">
              <div className="relative aspect-[4/5] overflow-hidden border border-cyan/15">
                <img src={item.img} alt={item.title} className="h-full w-full object-cover atlas-photo" loading="lazy" />
              </div>
              <h2 className="font-serif text-3xl font-light text-gold-soft">{item.title}</h2>
              <p className="text-sm text-ivory/75 leading-relaxed">{item.copy}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-gold/20 pt-12 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <p className="font-serif italic text-2xl text-ivory/90">
            Design a personalized multi-day wellness immersion.
          </p>
          <Link
            href="/enquire"
            className="inline-flex items-center gap-2 bg-gold text-forest-deep px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-ivory transition-colors"
          >
            Speak With Wellness Concierge <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
