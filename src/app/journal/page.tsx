import Link from "next/link";
import { readDb } from "@/lib/db";
import { DisplayHeading } from "@/components/motion/AtlasMotion";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Journal",
  description: "Essays on quiet architecture, natural materials, dusk lighting, and slow hospitality.",
};

export default function JournalPage() {
  const db = readDb();

  return (
    <div className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[1480px] px-6 md:px-12">
        <div className="max-w-3xl mb-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-bronze mb-4">
            The Velora Journal
          </p>
          <DisplayHeading
            as="h1"
            className="font-display text-5xl md:text-6xl font-semibold tracking-[-0.03em] text-mist leading-[1.03]"
          >
            Field notes on silence, geography, and light.
          </DisplayHeading>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {db.journalArticles.map((art) => (
            <Link key={art.id} href={`/journal/${art.slug}`} className="group block space-y-4">
              <div className="relative aspect-[16/11] overflow-hidden border border-cyan/15">
                <img src={art.heroImage} alt={art.title} className="h-full w-full object-cover atlas-photo" loading="lazy" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                {art.category} · {art.publishedAt} · {art.readTime}
              </p>
              <h2 className="font-serif text-2xl md:text-3xl font-light text-forest leading-snug group-hover:text-bronze transition-colors">
                {art.title}
              </h2>
              <p className="text-sm text-charcoal/72 leading-relaxed">{art.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
