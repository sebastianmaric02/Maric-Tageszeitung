import {
  getAnalysisArticles,
  getArticleSummaries,
  getArticlesByRessort,
  getArticlesByRessorts,
  getLatestArticles,
  getLeadArticle,
  getSummaries,
  getTopStories,
} from "@/lib/articles";
import { BriefingSection } from "@/components/briefing/BriefingSection";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Container } from "@/components/ui/Container";
import { HeroStory } from "@/components/home/HeroStory";
import { LatestNews } from "@/components/home/LatestNews";
import { RessortSection } from "@/components/home/RessortSection";
import { AnalysisSection } from "@/components/home/AnalysisSection";
import { ArchiveSection } from "@/components/home/ArchiveSection";

export default async function HomePage() {
  const lead = await getLeadArticle();
  const topStories = await getTopStories(4, [lead.slug]);
  const used = [lead.slug, ...topStories.map((a) => a.slug)];
  const briefing = await getSummaries();
  const notUsed = (list: { slug: string }[]) => list.filter((a) => !used.includes(a.slug));
  const [latest, schweiz, basel, international, politik, wirtschaft, techWissen, analysen, summaries] = await Promise.all([
    getLatestArticles(10, used),
    getArticlesByRessort("schweiz"),
    getArticlesByRessort("basel"),
    getArticlesByRessort("international"),
    getArticlesByRessort("politik"),
    getArticlesByRessorts(["wirtschaft", "finanzen"]),
    getArticlesByRessorts(["technologie", "wissen"]),
    getAnalysisArticles(3),
    getArticleSummaries(),
  ]);

  return (
    <Container className="pt-8">
      <h1 className="sr-only">MARIC TAGESZEITUNG – Startseite</h1>

      {/* Hauptgeschichte + Neueste Nachrichten */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <HeroStory article={lead} />
          {topStories.length > 0 && (
            <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {topStories.map((a) => (
                <ArticleCard key={a.slug} article={a} variant="standard" />
              ))}
            </div>
          )}
        </div>
        <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
          <LatestNews articles={latest} />
        </aside>
      </div>

      <BriefingSection topics={briefing.topics} generatedAt={briefing.generatedAt} />

      <RessortSection id="schweiz" title="Schweiz" href="/schweiz" articles={notUsed(schweiz) as typeof schweiz} layout="feature-left" />
      <RessortSection id="basel" title="Basel und Nordwestschweiz" href="/basel" articles={basel} layout="feature-right" />
      <RessortSection id="international" title="International" href="/international" articles={notUsed(international) as typeof international} layout="columns" />
      <RessortSection id="politik" title="Politik" href="/politik" articles={politik} layout="feature-left" />
      <RessortSection id="wirtschaft" title="Wirtschaft und Finanzen" href="/wirtschaft" articles={wirtschaft} layout="columns" />
      <RessortSection id="technologie" title="Technologie und Wissen" href="/technologie" articles={techWissen} layout="feature-right" />
      <AnalysisSection articles={analysen} />
      <ArchiveSection summaries={summaries} limit={5} />
    </Container>
  );
}
