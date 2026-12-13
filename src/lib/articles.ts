/**
 * Datenzugriffsschicht.
 *
 * Alle Seiten lesen Artikel ausschliesslich über diese Funktionen.
 *
 * Quellen:
 *  1. Live-Meldungen aus RSS-Feeds (src/lib/data/live-feed.json, wird vor
 *     jedem Bau von scripts/fetch-feeds.mjs erzeugt). Nur Schlagzeile,
 *     Anriss und Link zum Original.
 *  2. Beispieldaten (src/lib/data/demo-articles.ts) als Rückfall, wenn keine
 *     Live-Meldungen vorhanden sind – z. B. lokal ohne `npm run feeds`.
 *
 * Später kommt Supabase als dritte Quelle (eigene Artikel, Archiv) hinzu.
 */

import { DEMO_ARTICLES, DEMO_BREAKING_NEWS } from "./data/demo-articles";
import liveFeedJson from "./data/live-feed.json";
import summariesJson from "./data/summaries.json";
import type { Article, BreakingNews, FeedItem, ImageTone, LiveFeed, RessortSlug, SummaryFile, SummaryTopic } from "./types";

const liveFeed = liveFeedJson as LiveFeed;
const summaries = summariesJson as SummaryFile;

/** Meldungs-ID → Thema der KI-Zusammenfassung */
const SUMMARY_BY_ITEM = new Map<string, string>();
for (const t of summaries.topics) for (const s of t.sources) SUMMARY_BY_ITEM.set(s.id, t.id);

/** Ab dieser Anzahl Live-Meldungen werden die Beispieldaten ausgeblendet */
const MIN_LIVE_ITEMS = 10;

const RESSORT_TONES: Record<RessortSlug, ImageTone> = {
  schweiz: "alpine",
  basel: "rhine",
  international: "slate",
  politik: "bordeaux",
  wirtschaft: "sand",
  finanzen: "night",
  technologie: "night",
  wissen: "forest",
  gesellschaft: "paper",
  hintergrund: "bordeaux",
};

function feedItemToArticle(item: FeedItem): Article {
  return {
    id: `feed-${item.id}`,
    slug: `${item.sourceId}-${item.id}`,
    ressort: item.ressort,
    kicker: item.source,
    title: item.title,
    subtitle: item.excerpt,
    excerpt: item.excerpt,
    author: item.source,
    publishedAt: item.publishedAt,
    updatedAt: item.publishedAt,
    image: {
      src: item.imageUrl ?? undefined,
      alt: item.title,
      caption: item.title,
      credit: `Bild: ${item.source}`,
      tone: RESSORT_TONES[item.ressort],
    },
    body: [],
    sources: [{ label: item.source, url: item.url }],
    tags: [],
    isAnalysis: item.ressort === "hintergrund",
    isDemo: false,
    external: { url: item.url, source: item.source },
    summaryId: SUMMARY_BY_ITEM.get(item.id),
  };
}

function byNewest(a: Article, b: Article): number {
  return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
}

const LIVE_ARTICLES: Article[] = liveFeed.items.map(feedItemToArticle).sort(byNewest);

export function isLiveMode(): boolean {
  return LIVE_ARTICLES.length >= MIN_LIVE_ITEMS;
}

export interface FeedMeta {
  live: boolean;
  generatedAt: string | null;
  sources: string[];
}

export async function getFeedMeta(): Promise<FeedMeta> {
  const sources = [...new Set(liveFeed.sources.filter((s) => s.count > 0).map((s) => s.source))];
  return { live: isLiveMode(), generatedAt: liveFeed.generatedAt, sources };
}

/** Alle Artikel/Meldungen der aktuellen Ausgabe (live oder Beispieldaten) */
export async function getAllArticles(): Promise<Article[]> {
  return isLiveMode() ? LIVE_ARTICLES : [...DEMO_ARTICLES].sort(byNewest);
}

/** Artikel mit eigener Artikelseite (aktuell nur die Beispieldaten, später eigene Texte aus Supabase) */
export async function getInternalArticles(): Promise<Article[]> {
  return [...DEMO_ARTICLES].sort(byNewest);
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return DEMO_ARTICLES.find((a) => a.slug === slug);
}

export async function getLeadArticle(): Promise<Article> {
  const all = await getAllArticles();
  if (isLiveMode()) {
    return all.find((a) => a.ressort === "schweiz" || a.ressort === "international") ?? all[0];
  }
  return all.find((a) => a.isLead) ?? all[0];
}

/** Weitere wichtige Meldungen unter der Hauptgeschichte (nur im Live-Betrieb) */
export async function getTopStories(limit: number, excludeSlugs: string[] = []): Promise<Article[]> {
  if (!isLiveMode()) return [];
  const all = await getAllArticles();
  const top = all.filter(
    (a) => (a.ressort === "schweiz" || a.ressort === "international") && !excludeSlugs.includes(a.slug),
  );
  // möglichst verschiedene Quellen
  const picked: Article[] = [];
  const usedSources = new Set<string>();
  for (const a of top) {
    if (picked.length >= limit) break;
    if (!usedSources.has(a.external?.source ?? "")) {
      picked.push(a);
      usedSources.add(a.external?.source ?? "");
    }
  }
  for (const a of top) {
    if (picked.length >= limit) break;
    if (!picked.includes(a)) picked.push(a);
  }
  return picked;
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
  const all = await getInternalArticles();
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
  if (!isLiveMode()) return DEMO_BREAKING_NEWS;
  return LIVE_ARTICLES.slice(0, 6).map((a) => ({
    id: a.id,
    text: `${a.external?.source}: ${a.title}`,
    time: a.publishedAt,
    href: a.external?.url,
  }));
}

/** Link-Ziel eines Artikels: Original beim Verlag oder eigene Artikelseite */
export function articleHref(article: Article): string {
  return article.external?.url ?? `/artikel/${article.slug}`;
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
  const all = await getInternalArticles();
  return all.map(({ slug, title, ressort, publishedAt, kicker }) => ({
    slug,
    title,
    ressort,
    publishedAt,
    kicker,
  }));
}

/** «Das Wichtigste in Kürze» – KI-Zusammenfassungen (leer ohne API-Schlüssel) */
export async function getSummaries(ressort?: RessortSlug): Promise<{ generatedAt: string | null; topics: SummaryTopic[] }> {
  const topics = ressort ? summaries.topics.filter((t) => t.ressort === ressort) : summaries.topics;
  return { generatedAt: summaries.generatedAt, topics };
}
