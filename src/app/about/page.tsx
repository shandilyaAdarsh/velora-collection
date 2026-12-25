import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const metadata = {
  title: "About",
  description: "The architectural vision and brand ethos behind Velora Collection.",
};

export default function AboutPage() {
  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12 space-y-24">
        <div className="max-w-4xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
            About Velora Collection
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-7xl font-semibold tracking-[-0.03em] text-mist leading-[1.01]"
          >
            An interactive travel atlas imagining quiet atmospheric sanctuaries.
          </DisplayHeading>
          <p className="text-base text-charcoal/75 mt-8 leading-[1.82] max-w-2xl font-light">
            Velora Collection is an architectural luxury hospitality concept brand.
            All four destinations — Solmara, Kaelen, Veyra, and Orenna — are
            fictional sanctuaries conceived to showcase cinematic digital storytelling,
            real-time 3D architectural exploration, and transparent reservation design.
          </p>
        </div>

        <div className="relative aspect-[21/9] overflow-hidden border border-cyan/15">
          <img
            src="/images/exp-architecture.jpg"
            alt="Minimalist contemporary architectural residence"
            className="h-full w-full object-cover atlas-photo"
            loading="lazy"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-4 border-t border-charcoal/12">
          {[
            {
              num: "01",
              title: "Material Restraint",
              body: "We favor honed limestone, smoked timber, blackened bronze, and lime plaster that gather warmth and patina alongside sea wind, forest mist, and mountain frost.",
            },
            {
              num: "02",
              title: "Light & Acoustic Hush",
              body: "Every interior is calibrated around 2400K dusk illumination below eye level, deep shaded eaves, and reflective water planes that quiet the horizon.",
            },
            {
              num: "03",
              title: "Transparent Hospitality",
              body: "In our digital flagship, demo availability is honestly labeled, estimated pricing is separated from confirmed rates, and zero false reservations are claimed.",
            },
          ].map((p) => (
            <div key={p.num} className="space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-bronze">{p.num}</p>
              <h2 className="font-serif text-3xl font-light text-forest">{p.title}</h2>
              <p className="text-sm text-charcoal/75 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 bg-forest text-ivory px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-forest-soft transition-colors"
          >
            Explore Sanctuaries <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/enquire"
            className="inline-flex items-center gap-2 border border-charcoal/25 px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] hover:border-forest transition-colors"
          >
            Make an Enquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
