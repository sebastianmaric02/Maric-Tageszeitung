import Link from "next/link";
import type { Article } from "@/lib/types";
import { Kicker } from "@/components/article/Kicker";
import { ArticleMeta } from "@/components/article/ArticleMeta";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Hintergrund und Analysen – ruhige, textbetonte Gestaltung */
export function AnalysisSection({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  return (
    <section aria-labelledby="analysis-title" className="mt-14">
      <SectionHeader id="analysis-title" title="Hintergrund und Analysen" href="/hintergrund" />
      <div className="grid gap-px bg-rule md:grid-cols-3">
        {articles.map((a, i) => (
          <article key={a.slug} className="group bg-paper-soft p-6 sm:p-8">
            <span className="font-display text-5xl font-bold leading-none text-accent/25" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="mt-3">
              <Kicker article={a} withRessort={false} />
              <p className="font-sans text-[11px] font-semibold uppercase tracking-widest text-muted">{a.kicker}</p>
              <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-ink">
                <Link href={`/artikel/${a.slug}`} className="headline-link">
                  {a.title}
                </Link>
              </h3>
              <p className="mt-3 font-serif text-[15px] italic leading-relaxed text-graphite">{a.subtitle}</p>
              <p className="mt-4 font-sans text-xs font-semibold text-ink">{a.author}</p>
              <ArticleMeta article={a} className="mt-1" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
