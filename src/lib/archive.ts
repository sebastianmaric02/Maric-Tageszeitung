"use client";

/**
 * Persönliches Nachrichtenarchiv.
 *
 * Phase 1: Speicherung im Browser (localStorage).
 * Später: Ersetzen durch Supabase-Tabelle `archive_entries`
 * (siehe src/lib/supabase/schema.sql). Die Komponenten verwenden nur
 * diese Funktionen, dadurch bleibt der Wechsel lokal.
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

export function toggleArchive(slug: string): boolean {
  const entries = readArchive();
  const exists = entries.some((e) => e.articleSlug === slug);
  const next = exists
    ? entries.filter((e) => e.articleSlug !== slug)
    : [{ articleSlug: slug, savedAt: new Date().toISOString() }, ...entries];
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
