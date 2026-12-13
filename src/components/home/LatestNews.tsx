import type { Article } from "@/lib/types";
import { ArticleCard } from "@/components/article/ArticleCard";

export function LatestNews({ articles }: { articles: Article[] }) {
  return (
    <section aria-labelledby="latest-title">
      <div className="mb-1 flex items-center gap-2 border-t-[3px] border-accent pt-3">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        <h2 id="latest-title" className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-ink">
          Neueste Nachrichten
        </h2>
      </div>
      <div className="divide-y divide-rule">
        {articles.map((a) => (
          <ArticleCard key={a.slug} article={a} variant="compact" />
        ))}
      </div>
    </section>
  );
}
