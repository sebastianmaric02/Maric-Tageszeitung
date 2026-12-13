import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticlesByRessort, getSummaries } from "@/lib/articles";
import { BriefingSection } from "@/components/briefing/BriefingSection";
import { RESSORT_SLUGS, getRessort, isRessortSlug } from "@/lib/ressorts";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/article/ArticleCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return RESSORT_SLUGS.map((ressort) => ({ ressort }));
}

type Params = Promise<{ ressort: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { ressort } = await params;
  const r = getRessort(ressort);
  return r ? { title: r.title, description: r.description } : {};
}

export default async function RessortPage({ params }: { params: Params }) {
  const { ressort: slug } = await params;
  if (!isRessortSlug(slug)) notFound();
  const ressort = getRessort(slug)!;
  const articles = await getArticlesByRessort(slug, 40);
  const [first, ...rest] = articles;
  const briefing = await getSummaries(slug);

  return (
    <Container className="pt-10">
      <header className="border-b border-ink pb-6">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-accent">Ressort</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">{ressort.title}</h1>
        <p className="mt-3 max-w-2xl font-serif text-lg italic text-graphite">{ressort.description}</p>
      </header>

      {articles.length === 0 ? (
        <p className="mt-10 font-serif text-lg text-graphite">In diesem Ressort sind im Moment keine aktuellen Meldungen vorhanden.</p>
      ) : (
        <>
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <ArticleCard article={first} variant="feature" withRessort={false} />
            </div>
            <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
              <h2 className="border-t-[3px] border-accent pt-3 font-sans text-xs font-bold uppercase tracking-[0.18em] text-ink">
                Chronologie
              </h2>
              <div className="divide-y divide-rule">
                {articles.slice(0, 12).map((a) => (
                  <ArticleCard key={a.slug} article={a} variant="compact" withRessort={false} />
                ))}
              </div>
            </aside>
          </div>

          <BriefingSection
            topics={briefing.topics}
            generatedAt={briefing.generatedAt}
            title={`Kurz erklärt: ${ressort.name}`}
            limit={6}
          />

          {rest.length > 0 && (
            <section aria-labelledby="more-title" className="mt-14">
              <h2 id="more-title" className="section-rule mb-6 pt-3 font-display text-2xl font-bold text-ink">
                Weitere Artikel
              </h2>
              <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <ArticleCard key={a.slug} article={a} variant="standard" withRessort={false} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </Container>
  );
}
