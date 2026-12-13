"use client";

/**
 * Persönliches Nachrichtenarchiv.
 *
 * Phase 1: Speicherung im Browser (localStorage). Jeder Eintrag enthält eine
 * Momentaufnahme (Titel, Link, Quelle), damit gespeicherte Meldungen auch
 * dann lesbar bleiben, wenn sie nicht mehr im aktuellen Feed stehen.
 * Später: Supabase-Tabelle `archive_entries` (siehe src/lib/supabase/schema.sql).
 */

import type { ArchiveEntry } from "./types";

const STORAGE_KEY = "maric-archiv-v1";
const EVENT = "maric-archiv-changed";

export function readArchive(): ArchiveEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ArchiveEntry[]) : [];
  } catch {
    return [];
  }
}

function writeArchive(entries: ArchiveEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Speicher nicht verfügbar (z. B. privater Modus) – still ignorieren
  }
  window.dispatchEvent(new Event(EVENT));
}

export function isArchived(slug: string): boolean {
  return readArchive().some((e) => e.articleSlug === slug);
}

/** Speichert bzw. entfernt einen Eintrag. Gibt zurück, ob er danach gespeichert ist. */
export function toggleArchive(entry: Omit<ArchiveEntry, "savedAt">): boolean {
  const entries = readArchive();
  const exists = entries.some((e) => e.articleSlug === entry.articleSlug);
  const next = exists
    ? entries.filter((e) => e.articleSlug !== entry.articleSlug)
    : [{ ...entry, savedAt: new Date().toISOString() }, ...entries];
  writeArchive(next);
  return !exists;
}

export function removeFromArchive(slug: string): void {
  writeArchive(readArchive().filter((e) => e.articleSlug !== slug));
}

export function subscribeArchive(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}
