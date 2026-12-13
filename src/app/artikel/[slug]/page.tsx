import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Info, Link as LinkIcon, RefreshCw } from "lucide-react";
import { getArticleBySlug, getInternalArticles, getRelatedArticles } from "@/lib/articles";
import { getRessort } from "@/lib/ressorts";
import { formatDateTime, readingTime } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { ArticleImage } from "@/components/article/ArticleImage";
import { ArticleCard } from "@/components/article/ArticleCard";
import { SaveButton } from "@/components/article/SaveButton";
import { DemoBadge } from "@/components/article/DemoBadge";

export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getInternalArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  return article ? { title: article.title, description: article.subtitle } : {};
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const ressort = getRessort(article.ressort);
  const related = await getRelatedArticles(article, 3);
  const minutes = readingTime(article.body);
  const wasUpdated = article.updatedAt !== article.publishedAt;
  let firstParagraph = true;

  return (
    <Container className="pt-8">
      <article>
        <nav aria-label="Brotkrumen" className="font-sans text-xs text-muted">
          <Link href="/" className="hover:text-accent">
            Startseite
          </Link>
          <span className="mx-2">/</span>
          {ressort && (
            <Link href={`/${ressort.slug}`} className="font-semibold uppercase tracking-wider text-accent hover:underline">
              {ressort.name}
            </Link>
          )}
        </nav>

        <header className="mx-auto mt-6 max-w-3xl text-center">
          <div className="flex items-center justify-center gap-2">
            {ressort && (
              <Link href={`/${ressort.slug}`} className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-accent">
                {ressort.title}
              </Link>
            )}
            {article.isDemo && <DemoBadge />}
          </div>
          <p className="mt-2 font-sans text-xs uppercase tracking-widest text-muted">{article.kicker}</p>
          <h1 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
            {article.title}
          </h1>
          <p className="mt-5 font-serif text-lg leading-relaxed text-graphite sm:text-xl">{article.subtitle}</p>
        </header>

        {article.isDemo && (
          <div role="note" className="mx-auto mt-8 flex max-w-3xl items-start gap-3 border-l-4 border-accent bg-accent-soft p-4 font-sans text-sm text-ink">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
            <p>
              <strong>Beispielartikel.</strong> Dieser Text ist frei erfunden und dient ausschliesslich der Gestaltung. Er
              enthält keine echten Nachrichten.
            </p>
          </div>
        )}

        <figure className="mx-auto mt-8 max-w-5xl">
          <ArticleImage image={article.image} ratio="wide" priority sizes="(min-width: 1024px) 1000px, 100vw" />
          <figcaption className="mt-2 font-sans text-xs text-muted">
            {article.image.caption} <span className="text-rule">|</span> {article.image.credit}
          </figcaption>
        </figure>

        <div className="mx-auto mt-8 max-w-[680px]">
          {/* Meta-Leiste */}
          <div className="flex flex-col gap-4 border-y border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-sans text-xs text-graphite">
              <p className="text-sm font-semibold text-ink">{article.author}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                  Veröffentlicht: <time dateTime={article.publishedAt}>{formatDateTime(article.publishedAt)}</time>
                </span>
                {wasUpdated && (
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                    Aktualisiert: <time dateTime={article.updatedAt}>{formatDateTime(article.updatedAt)}</time>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  Lesezeit: {minutes} Min.
                </span>
              </p>
            </div>
            <SaveButton
              variant="full"
              slug={article.slug}
              title={article.title}
              href={`/artikel/${article.slug}`}
              ressort={article.ressort}
              className="self-start sm:self-center"
            />
          </div>

          {/* Artikeltext */}
          <div className="mt-8 font-serif text-[19px] leading-[1.75] text-ink">
            {article.body.map((p, i) => {
              if (p.startsWith("## ")) {
                return (
                  <h2 key={i} className="mb-3 mt-10 font-display text-2xl font-bold leading-snug">
                    {p.slice(3)}
                  </h2>
                );
              }
              const cls = firstParagraph ? "drop-cap mb-6" : "mb-6";
              firstParagraph = false;
              return (
                <p key={i} className={cls}>
                  {p}
                </p>
              );
            })}
          </div>

          {/* Tags */}
          {article.tags.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Themen">
              {article.tags.map((t) => (
                <li key={t} className="border border-rule px-2.5 py-1 font-sans text-xs text-graphite">
                  {t}
                </li>
              ))}
            </ul>
          )}

          {/* Quellen */}
          <section aria-labelledby="sources-title" className="mt-10 bg-paper-soft p-6">
            <h2 id="sources-title" className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.18em] text-ink">
              <LinkIcon className="h-4 w-4 text-accent" aria-hidden />
              Quellen
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 font-sans text-sm text-graphite">
              {article.sources.map((s, i) => (
                <li key={i}>
                  {s.url ? (
                    <a href={s.url} className="underline hover:text-accent" target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                </li>
              ))}
            </ol>
            {article.isDemo && (
              <p className="mt-3 font-sans text-xs italic text-muted">
                Platzhalter – bei echten Artikeln werden hier die verwendeten Originalquellen verlinkt.
              </p>
            )}
          </section>

          <div className="mt-8">
            <Link href={ressort ? `/${ressort.slug}` : "/"} className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-accent hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Mehr aus {ressort?.name ?? "der Startseite"}
            </Link>
          </div>
        </div>
      </article>

      {/* Ähnliche Artikel */}
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16">
          <h2 id="related-title" className="section-rule mb-6 pt-3 font-display text-2xl font-bold text-ink">
            Ähnliche Artikel
          </h2>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="standard" />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
