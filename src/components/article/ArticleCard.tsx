import type { Article } from "@/lib/types";
import { cn, formatSmartTime, formatTime } from "@/lib/format";
import { ArticleImage } from "./ArticleImage";
import { ArticleLink } from "./ArticleLink";
import { ArticleMeta } from "./ArticleMeta";
import { Kicker } from "./Kicker";

type Variant = "feature" | "standard" | "horizontal" | "compact" | "text";

interface Props {
  article: Article;
  variant?: Variant;
  withRessort?: boolean;
  className?: string;
}

/**
 * Teaser in mehreren Ausprägungen:
 *  feature    – grosses Bild, grosser Titel, Untertitel
 *  standard   – Bild oben, mittlerer Titel
 *  horizontal – kleines Bild links, Titel rechts
 *  compact    – Zeit + Titel, ohne Bild (Nachrichtenliste)
 *  text       – Titel + Anriss, ohne Bild
 *
 * Fremdmeldungen (RSS) zeigen das Vorschaubild aus dem Feed. Fehlt es, wird
 * die Meldung rein typografisch gesetzt – Platzhalter wären bei echten
 * Nachrichten irreführend.
 */
export function ArticleCard({ article, variant = "standard", withRessort = true, className }: Props) {
  if (variant === "compact") {
    return (
      <article className={cn("group grid grid-cols-[3.25rem_1fr] gap-3 py-3", className)}>
        <time dateTime={article.publishedAt} className="pt-0.5 font-sans text-xs font-semibold tabular-nums leading-tight text-accent">
          {article.external ? formatSmartTime(article.publishedAt) : formatTime(article.publishedAt)}
        </time>
        <div>
          <Kicker article={article} withRessort={withRessort} />
          <h3 className="font-serif text-[17px] font-semibold leading-snug text-ink">
            <ArticleLink article={article} className="headline-link">
              {article.title}
            </ArticleLink>
          </h3>
        </div>
      </article>
    );
  }

  // Fremdmeldungen ohne Bild aus dem Feed: rein typografisch
  if (article.external && !article.image.src) {
    const big = variant === "feature";
    const small = variant === "horizontal";
    return (
      <article className={cn("group", className)}>
        <Kicker article={article} withRessort={withRessort} />
        <h3
          className={cn(
            "font-display font-bold leading-tight text-ink",
            big ? "text-3xl sm:text-[2.4rem] sm:leading-[1.12]" : small ? "font-serif text-lg font-semibold leading-snug" : "text-xl",
          )}
        >
          <ArticleLink article={article} className="headline-link">
            {article.title}
          </ArticleLink>
        </h3>
        {article.excerpt && !small && (
          <p className={cn("mt-2 font-serif leading-relaxed text-graphite", big ? "text-lg sm:text-xl" : "text-[15px] line-clamp-4")}>
            {article.excerpt}
          </p>
        )}
        <ArticleMeta article={article} className="mt-2" />
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className={cn("group grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[9rem_1fr]", className)}>
        <ArticleLink article={article} tabIndex={-1} aria-hidden>
          <ArticleImage image={article.image} ratio="classic" showLabel={false} sizes="150px" />
        </ArticleLink>
        <div>
          <Kicker article={article} withRessort={withRessort} />
          <h3 className="font-serif text-base font-semibold leading-snug text-ink sm:text-lg">
            <ArticleLink article={article} className="headline-link">
              {article.title}
            </ArticleLink>
          </h3>
          <ArticleMeta article={article} className="mt-1.5" />
        </div>
      </article>
    );
  }

  if (variant === "text") {
    return (
      <article className={cn("group", className)}>
        <Kicker article={article} withRessort={withRessort} />
        <h3 className="font-serif text-xl font-semibold leading-snug text-ink">
          <ArticleLink article={article} className="headline-link">
            {article.title}
          </ArticleLink>
        </h3>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-graphite">{article.subtitle}</p>
        <ArticleMeta article={article} className="mt-2" />
      </article>
    );
  }

  const isFeature = variant === "feature";
  return (
    <article className={cn("group", className)}>
      <ArticleLink article={article} tabIndex={-1} aria-hidden className="block">
        <ArticleImage
          image={article.image}
          ratio={isFeature ? "wide" : "classic"}
          sizes={isFeature ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 100vw"}
        />
      </ArticleLink>
      <div className="mt-3">
        <Kicker article={article} withRessort={withRessort} />
        <h3 className={cn("font-display font-bold leading-tight text-ink", isFeature ? "text-2xl sm:text-3xl" : "text-xl")}>
          <ArticleLink article={article} className="headline-link">
            {article.title}
          </ArticleLink>
        </h3>
        <p className={cn("mt-2 font-serif leading-relaxed text-graphite", isFeature ? "text-[17px]" : "text-[15px]")}>
          {isFeature ? article.subtitle : article.excerpt}
        </p>
        <ArticleMeta article={article} className="mt-2" />
      </div>
    </article>
  );
}
