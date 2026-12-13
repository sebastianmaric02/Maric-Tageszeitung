import Link from "next/link";
import type { Article } from "@/lib/types";
import { ArticleImage } from "@/components/article/ArticleImage";
import { ArticleMeta } from "@/components/article/ArticleMeta";
import { Kicker } from "@/components/article/Kicker";

/** Die grosse Titelgeschichte der Ausgabe */
export function HeroStory({ article }: { article: Article }) {
  const href = `/artikel/${article.slug}`;
  return (
    <article className="group" aria-labelledby="hero-title">
      <Link href={href} tabIndex={-1} aria-hidden className="block">
        <ArticleImage image={article.image} ratio="hero" priority sizes="(min-width: 1024px) 66vw, 100vw" />
      </Link>
      {article.image.caption && (
        <p className="mt-1.5 font-sans text-[11px] text-muted">
          {article.image.caption} · {article.image.credit}
        </p>
      )}
      <div className="mt-5">
        <Kicker article={article} />
        <p className="font-sans text-xs font-medium uppercase tracking-widest text-muted">{article.kicker}</p>
        <h2 id="hero-title" className="mt-2 font-display text-[2rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
          <Link href={href} className="headline-link">
            {article.title}
          </Link>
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
