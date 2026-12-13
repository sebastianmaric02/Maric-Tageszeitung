"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Archive, ArrowRight, ArrowUpRight, BookOpen, Trash } from "lucide-react";
import type { ArticleSummary } from "@/lib/articles";
import type { ArchiveEntry } from "@/lib/types";
import { readArchive, removeFromArchive, subscribeArchive } from "@/lib/archive";
import { getRessort } from "@/lib/ressorts";
import { formatShortDate } from "@/lib/format";

interface Props {
  summaries: ArticleSummary[];
  /** Begrenzung für die Startseite; ohne Wert werden alle Einträge gezeigt */
  limit?: number;
  showHeader?: boolean;
}

/** Persönliches Nachrichtenarchiv (Phase 1: im Browser gespeichert) */
export function ArchiveSection({ summaries, limit, showHeader = true }: Props) {
  const [entries, setEntries] = useState<ArchiveEntry[] | null>(null);

  useEffect(() => {
    const sync = () => setEntries(readArchive());
    sync();
    return subscribeArchive(sync);
  }, []);

  const bySlug = new Map(summaries.map((s) => [s.slug, s]));
  // Einträge enthalten eine Momentaufnahme; ältere Einträge ohne Titel werden über die Beispieldaten ergänzt
  const items = (entries ?? [])
    .map((e) => {
      const known = bySlug.get(e.articleSlug);
      const title = e.title ?? known?.title;
      if (!title) return null;
      return {
        entry: e,
        title,
        href: e.href ?? `/artikel/${e.articleSlug}`,
        ressort: e.ressort ?? known?.ressort,
        source: e.source,
      };
    })
    .filter((x) => x !== null);
  const visible = typeof limit === "number" ? items.slice(0, limit) : items;

  return (
    <section aria-labelledby="archive-title" className={showHeader ? "mt-14" : undefined}>
      {showHeader && (
        <div className="section-rule mb-6 flex items-baseline justify-between gap-4 pt-3">
          <h2 id="archive-title" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
            <Archive className="h-6 w-6 text-accent" aria-hidden />
            Persönliches Nachrichtenarchiv
          </h2>
          <Link href="/archiv" className="group inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold uppercase tracking-wider text-accent">
            Zum Archiv
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      )}

      {entries === null ? (
        <div className="h-24 animate-pulse bg-paper-soft" />
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-start gap-3 border border-dashed border-rule bg-paper-soft p-6 sm:flex-row sm:items-center sm:p-8">
          <BookOpen className="h-8 w-8 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-serif text-lg text-ink">Ihr Archiv ist noch leer.</p>
            <p className="mt-1 font-sans text-sm text-muted">
              Tippen Sie bei einer Meldung auf das Lesezeichen-Symbol. Gespeicherte Meldungen erscheinen hier – vorerst
              nur in diesem Browser, später synchronisiert über Supabase.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {visible.map(({ entry, title, href, ressort, source }) => (
            <li key={entry.articleSlug} className="flex items-start justify-between gap-4 py-4">
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                  {source ? `${source} · ` : ""}
                  {ressort ? getRessort(ressort)?.name : ""}
                  <span className="ml-2 font-medium normal-case tracking-normal text-muted">
                    gespeichert am {formatShortDate(entry.savedAt)}
                  </span>
                </p>
                {href.startsWith("http") ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 block font-serif text-lg font-semibold leading-snug text-ink hover:text-accent">
                    {title}
                    <ArrowUpRight className="ml-1 inline h-4 w-4 text-muted" aria-label="(externer Link)" />
                  </a>
                ) : (
                  <Link href={href} className="mt-1 block font-serif text-lg font-semibold leading-snug text-ink hover:text-accent">
                    {title}
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeFromArchive(entry.articleSlug)}
                className="shrink-0 p-2 text-muted hover:text-accent"
                aria-label={`«${title}» aus dem Archiv entfernen`}
              >
                <Trash className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {typeof limit === "number" && items.length > limit && (
        <p className="mt-3 font-sans text-xs text-muted">
          und {items.length - limit} weitere im <Link href="/archiv" className="text-accent underline">Archiv</Link>
        </p>
      )}
    </section>
  );
}
