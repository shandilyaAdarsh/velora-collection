import Link from "next/link";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const article = db.journalArticles.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <article className="bg-ivory text-charcoal pt-32 pb-28">
      <div className="mx-auto max-w-[920px] px-6 md:px-10 space-y-10">
        <div className="space-y-4">
          <Link
            href="/journal"
            className="font-mono text-[10px] uppercase tracking-[0.24em] text-bronze hover:text-forest"
          >
            ← Back to Journal
          </Link>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-bronze pt-2">
            {article.category} · {article.publishedAt} · {article.readTime}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-forest leading-[1.06]">
            {article.title}
          </h1>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
            By {article.author}
          </p>
        </div>

        <div className="overflow-hidden aspect-[16/10]">
          <img
            src={article.heroImage}
            alt={article.title}
            className="h-full w-full object-cover atlas-photo"
          />
        </div>

        <div className="space-y-6 text-[16px] text-charcoal/82 leading-[1.88] font-light">
          {article.bodyParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
