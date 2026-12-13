/** Formatierungshilfen – alle Zeiten in Schweizer Zeit (Europe/Zurich). */

export const TIME_ZONE = "Europe/Zurich";
const LOCALE = "de-CH";

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Heute: „14:05“ – sonst „12.12., 14:05“ (bezogen auf den Zeitpunkt des Seitenbaus) */
export function formatSmartTime(iso: string, now: Date = new Date()): string {
  const day = (d: Date) =>
    new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit", timeZone: TIME_ZONE }).format(d);
  const d = new Date(iso);
  return day(d) === day(now) ? formatTime(iso) : `${day(d)}, ${formatTime(iso)}`;
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Lesezeit bei ca. 200 Wörtern pro Minute, mindestens 1 Minute */
export function readingTime(paragraphs: string[]): number {
  const words = paragraphs.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
