/**
 * Datenzugriffsschicht.
 *
 * Alle Seiten lesen Artikel ausschliesslich über diese Funktionen.
 * Aktuell stammen die Daten aus den Beispieldaten; sobald Supabase
 * konfiguriert ist, werden nur die Implementierungen hier ausgetauscht
 * (die Funktionen sind bereits asynchron).
 */

import { DEMO_ARTICLES, DEMO_BREAKING_NEWS } from "./data/demo-articles";
import type { Article, BreakingNews, RessortSlug } from "./types";

function byNewest(a: Article, b: Article): number {
  return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
}

export async function getAllArticles(): Promise<Article[]> {
  return [...DEMO_ARTICLES].sort(byNewest);
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return DEMO_ARTICLES.find((a) => a.slug === slug);
}

export async function getLeadArticle(): Promise<Article> {
  const all = await getAllArticles();
  return all.find((a) => a.isLead) ?? all[0];
}

export async function getLatestArticles(limit = 8, excludeSlugs: string[] = []): Promise<Article[]> {
  const all = await getAllArticles();
  return all.filter((a) => !excludeSlugs.includes(a.slug)).slice(0, limit);
}

export async function getArticlesByRessort(ressort: RessortSlug, limit?: number): Promise<Article[]> {
  const all = await getAllArticles();
  const list = all.filter((a) => a.ressort === ressort);
  return typeof limit === "number" ? list.slice(0, limit) : list;
}

/** Mehrere Ressorts zusammen, z. B. „Wirtschaft und Finanzen“ */
export async function getArticlesByRessorts(ressorts: RessortSlug[], limit?: number): Promise<Article[]> {
  const all = await getAllArticles();
  const list = all.filter((a) => ressorts.includes(a.ressort));
  return typeof limit === "number" ? list.slice(0, limit) : list;
}

export async function getAnalysisArticles(limit = 3): Promise<Article[]> {
  const all = await getAllArticles();
  return all.filter((a) => a.isAnalysis).slice(0, limit);
}

export async function getRelatedArticles(article: Article, limit = 3): Promise<Article[]> {
  const all = await getAllArticles();
  const others = all.filter((a) => a.slug !== article.slug);
  const score = (a: Article) =>
    (a.ressort === article.ressort ? 2 : 0) + a.tags.filter((t) => article.tags.includes(t)).length;
  return others
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || byNewest(x.a, y.a))
    .slice(0, limit)
    .map((x) => x.a);
}

export async function getBreakingNews(): Promise<BreakingNews[]> {
  return DEMO_BREAKING_NEWS;
}

/** Kompakte Artikelinfos für clientseitige Komponenten (z. B. Archiv) */
export interface ArticleSummary {
  slug: string;
  title: string;
  ressort: RessortSlug;
  publishedAt: string;
  kicker: string;
}

export async function getArticleSummaries(): Promise<ArticleSummary[]> {
  const all = await getAllArticles();
  return all.map(({ slug, title, ressort, publishedAt, kicker }) => ({
    slug,
    title,
    ressort,
    publishedAt,
    kicker,
  }));
}
