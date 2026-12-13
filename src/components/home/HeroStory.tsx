import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/lib/types";
import { ArticleImage } from "@/components/article/ArticleImage";
import { ArticleLink } from "@/components/article/ArticleLink";
import { ArticleMeta } from "@/components/article/ArticleMeta";
import { Kicker } from "@/components/article/Kicker";

/** Die grosse Titelgeschichte der Ausgabe */
export function HeroStory({ article }: { article: Article }) {
  if (article.external) {
    return (
      <article className="group border-b border-rule pb-8" aria-labelledby="hero-title">
        {article.image.src && (
          <ArticleLink article={article} tabIndex={-1} aria-hidden className="mb-5 block">
            <ArticleImage image={article.image} ratio="hero" priority />
          </ArticleLink>
        )}
        <Kicker article={article} />
        <h2 id="hero-title" className="mt-3 font-display text-[1.85rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl sm:leading-[1.06] lg:text-[3.6rem]">
          <ArticleLink article={article} className="headline-link">
            {article.title}
          </ArticleLink>
        </h2>
        {article.excerpt && (
          <p className="mt-5 max-w-3xl font-serif text-lg leading-relaxed text-graphite sm:text-xl">
            {article.excerpt}
          </p>
        )}
        <ArticleMeta article={article} className="mt-4 max-w-3xl" />
        <ArticleLink
          article={article}
          className="mt-6 inline-flex items-center gap-1.5 border border-ink px-4 py-2 font-sans text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white"
        >
          Weiterlesen bei {article.external.source}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </ArticleLink>
      </article>
    );
  }

  return (
    <article className="group" aria-labelledby="hero-title">
      <ArticleLink article={article} tabIndex={-1} aria-hidden className="block">
        <ArticleImage image={article.image} ratio="hero" priority sizes="(min-width: 1024px) 66vw, 100vw" />
      </ArticleLink>
      {article.image.caption && (
        <p className="mt-1.5 font-sans text-[11px] text-muted">
          {article.image.caption} · {article.image.credit}
        </p>
      )}
      <div className="mt-5">
        <Kicker article={article} />
        <p className="font-sans text-xs font-medium uppercase tracking-widest text-muted">{article.kicker}</p>
        <h2 id="hero-title" className="mt-2 font-display text-[2rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
          <ArticleLink article={article} className="headline-link">
            {article.title}
          </ArticleLink>
        </h2>
        <p className="mt-4 max-w-3xl font-serif text-lg leading-relaxed text-graphite sm:text-xl">{article.subtitle}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-sans text-xs font-semibold text-ink">{article.author}</span>
          <ArticleMeta article={article} />
        </div>
      </div>
    </article>
  );
}
