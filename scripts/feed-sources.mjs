/**
 * RSS-Quellen der MARIC TAGESZEITUNG.
 *
 * Es werden nur Schlagzeile, kurzer Anriss, Zeit, Quelle und Link
 * übernommen – der vollständige Artikel bleibt beim Verlag.
 *
 * Nur frei zugängliche Quellen: NZZ, Tages-Anzeiger und Basler Zeitung
 * sind kostenpflichtig und wurden daher entfernt.
 *
 * `ressort` bestimmt, in welcher Rubrik die Meldungen erscheinen.
 * Fällt eine Quelle aus, wird sie beim Bau einfach übersprungen.
 */

/** @type {{ id: string; source: string; ressort: string; url: string }[]} */
export const FEED_SOURCES = [
  // ── Schweiz ──
  { id: "srf-schweiz", source: "SRF", ressort: "schweiz", url: "https://www.srf.ch/news/bnf/rss/1646" },

  // ── Basel und Nordwestschweiz ──

  // ── International ──
  { id: "srf-international", source: "SRF", ressort: "international", url: "https://www.srf.ch/news/bnf/rss/1922" },
  { id: "tagesschau-ausland", source: "Tagesschau", ressort: "international", url: "https://www.tagesschau.de/ausland/index~rss2.xml" },
  { id: "dw", source: "Deutsche Welle", ressort: "international", url: "https://rss.dw.com/xml/rss-de-all" },

  // ── Politik ──
  { id: "tagesschau-inland", source: "Tagesschau", ressort: "politik", url: "https://www.tagesschau.de/inland/index~rss2.xml" },

  // ── Wirtschaft ──
  { id: "srf-wirtschaft", source: "SRF", ressort: "wirtschaft", url: "https://www.srf.ch/news/bnf/rss/1926" },
  { id: "dw-wirtschaft", source: "Deutsche Welle", ressort: "finanzen", url: "https://rss.dw.com/xml/rss-de-eco" },
  { id: "dlf-wirtschaft", source: "Deutschlandfunk", ressort: "finanzen", url: "https://www.deutschlandfunk.de/wirtschaft.html.rss" },
  { id: "zeit-wirtschaft", source: "Die Zeit", ressort: "finanzen", url: "https://newsfeed.zeit.de/wirtschaft/index" },
  { id: "spiegel-wirtschaft", source: "DER SPIEGEL", ressort: "finanzen", url: "https://www.spiegel.de/wirtschaft/index.rss" },
  { id: "tagesschau-wirtschaft", source: "Tagesschau", ressort: "wirtschaft", url: "https://www.tagesschau.de/wirtschaft/index~rss2.xml" },

  // ── Finanzen ──

  // ── Technologie ──
  { id: "heise", source: "heise online", ressort: "technologie", url: "https://www.heise.de/rss/heise-atom.xml" },

  // ── Wissen ──
  { id: "tagesschau-wissen", source: "Tagesschau", ressort: "wissen", url: "https://www.tagesschau.de/wissen/index~rss2.xml" },

  // ── Gesellschaft ──
  { id: "watson", source: "watson", ressort: "gesellschaft", url: "https://www.watson.ch/api/1.0/rss/index.xml" },

  // ── Hintergrund ──
  { id: "tagesschau-investigativ", source: "Tagesschau", ressort: "hintergrund", url: "https://www.tagesschau.de/investigativ/index~rss2.xml" },
];
