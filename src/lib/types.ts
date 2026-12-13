/**
 * Zentrale Datentypen der MARIC TAGESZEITUNG.
 * Die Struktur ist so gewählt, dass sie später 1:1 auf Supabase-Tabellen
 * (articles, sources, archive_entries) abgebildet werden kann.
 */

export type RessortSlug =
  | "schweiz"
  | "basel"
  | "international"
  | "politik"
  | "wirtschaft"
  | "finanzen"
  | "technologie"
  | "wissen"
  | "gesellschaft"
  | "hintergrund";

export interface Ressort {
  slug: RessortSlug;
  name: string;
  /** Längerer Titel für Rubrikenköpfe, z. B. „Basel und Nordwestschweiz“ */
  title: string;
  description: string;
}

/** Farbstimmung für Platzhalter-Bilder, solange keine echten Bilder vorhanden sind */
export type ImageTone =
  | "alpine"
  | "rhine"
  | "slate"
  | "sand"
  | "forest"
  | "night"
  | "bordeaux"
  | "paper";

export interface ArticleImage {
  /** Optionale echte Bild-URL. Ohne `src` wird ein gestalteter Platzhalter gezeigt. */
  src?: string;
  alt: string;
  caption?: string;
  credit: string;
  tone: ImageTone;
}

export interface ArticleSource {
  label: string;
  /** Bei Beispieldaten absichtlich leer bzw. „#“ */
  url?: string;
}

export interface Article {
  id: string;
  slug: string;
  ressort: RessortSlug;
  /** Kleine Dachzeile über dem Titel */
  kicker: string;
  title: string;
  subtitle: string;
  /** Kurzer Anriss für Teaser */
  excerpt: string;
  author: string;
  publishedAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  image: ArticleImage;
  /** Absätze; Zeilen, die mit „## “ beginnen, werden als Zwischentitel gesetzt */
  body: string[];
  sources: ArticleSource[];
  tags: string[];
  isBreaking?: boolean;
  isLead?: boolean;
  isAnalysis?: boolean;
  /** Markiert Beispieldaten. Alle Demo-Artikel haben `true`. */
  isDemo: boolean;
  /**
   * Gesetzt bei Meldungen aus RSS-Feeds anderer Medien. Es werden nur
   * Schlagzeile und Anriss gezeigt; der Link führt zum Originalartikel.
   */
  external?: {
    url: string;
    source: string;
  };
  /** ID der KI-Zusammenfassung, zu der diese Meldung gehört */
  summaryId?: string;
}

export interface BreakingNews {
  id: string;
  text: string;
  time: string; // ISO 8601
  href?: string;
}

export interface ArchiveEntry {
  articleSlug: string;
  savedAt: string; // ISO 8601
  note?: string;
  /** Momentaufnahme, damit gespeicherte Meldungen auch nach dem Verschwinden aus dem Feed lesbar bleiben */
  title?: string;
  href?: string;
  source?: string;
  ressort?: RessortSlug;
}

/** Eine Meldung, wie sie scripts/fetch-feeds.mjs in live-feed.json schreibt */
export interface FeedItem {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  source: string;
  sourceId: string;
  ressort: RessortSlug;
  publishedAt: string;
  /** Vorschaubild aus dem Feed (wird direkt vom Verlag geladen) */
  imageUrl?: string | null;
}

export interface FeedSourceStatus {
  id: string;
  source: string;
  ressort: string;
  ok: boolean;
  count: number;
  images?: number;
  error: string | null;
}

export interface LiveFeed {
  generatedAt: string | null;
  sources: FeedSourceStatus[];
  items: FeedItem[];
}

/** Eine Meldung, auf der eine KI-Zusammenfassung beruht */
export interface SummarySource {
  id: string;
  source: string;
  title: string;
  url: string;
  imageUrl: string | null;
  publishedAt: string;
}

/** Ein Thema aus «Das Wichtigste in Kürze» (erzeugt von scripts/summarize.mjs) */
export interface SummaryTopic {
  id: string;
  headline: string;
  summary: string;
  keyPoints: string[];
  ressort: RessortSlug;
  sources: SummarySource[];
  publishedAt: string;
}

export interface SummaryFile {
  generatedAt: string | null;
  model: string | null;
  topics: SummaryTopic[];
}
