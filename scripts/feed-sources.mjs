/**
 * RSS-Quellen der MARIC TAGESZEITUNG.
 *
 * Es werden nur Schlagzeile, kurzer Anriss, Zeit, Quelle und Link
 * übernommen – der vollständige Artikel bleibt beim Verlag.
 *
 * `ressort` bestimmt, in welcher Rubrik die Meldungen erscheinen.
 * Fällt eine Quelle aus, wird sie beim Bau einfach übersprungen.
 */

/** @type {{ id: string; source: string; ressort: string; url: string }[]} */
export const FEED_SOURCES = [
  // ── Schweiz ──
  { id: "nzz-schweiz", source: "NZZ", ressort: "schweiz", url: "https://www.nzz.ch/schweiz.rss" },
  { id: "srf-schweiz", source: "SRF", ressort: "schweiz", url: "https://www.srf.ch/news/bnf/rss/1646" },
  { id: "swissinfo", source: "Swissinfo", ressort: "schweiz", url: "https://www.swissinfo.ch/ger/rss/main" },

  // ── Basel und Nordwestschweiz ──
  { id: "baz-basel", source: "Basler Zeitung", ressort: "basel", url: "https://partner-feeds.publishing.tamedia.ch/rss/bazonline/basel" },
  { id: "telebasel", source: "Telebasel", ressort: "basel", url: "https://telebasel.ch/feed" },
  { id: "primenews", source: "Prime News", ressort: "basel", url: "https://primenews.ch/rss.xml" },

  // ── International ──
  { id: "nzz-international", source: "NZZ", ressort: "international", url: "https://www.nzz.ch/international.rss" },
  { id: "srf-international", source: "SRF", ressort: "international", url: "https://www.srf.ch/news/bnf/rss/1922" },
  { id: "tagesschau-ausland", source: "Tagesschau", ressort: "international", url: "https://www.tagesschau.de/ausland/index~rss2.xml" },
  { id: "dw", source: "Deutsche Welle", ressort: "international", url: "https://rss.dw.com/xml/rss-de-all" },

  // ── Politik ──
  { id: "tagi-schweiz", source: "Tages-Anzeiger", ressort: "politik", url: "https://partner-feeds.publishing.tamedia.ch/rss/tagesanzeiger/schweiz" },
  { id: "tagesschau-inland", source: "Tagesschau", ressort: "politik", url: "https://www.tagesschau.de/inland/index~rss2.xml" },

  // ── Wirtschaft ──
  { id: "nzz-wirtschaft", source: "NZZ", ressort: "wirtschaft", url: "https://www.nzz.ch/wirtschaft.rss" },
  { id: "srf-wirtschaft", source: "SRF", ressort: "wirtschaft", url: "https://www.srf.ch/news/bnf/rss/1926" },
  { id: "tagesschau-wirtschaft", source: "Tagesschau", ressort: "wirtschaft", url: "https://www.tagesschau.de/wirtschaft/index~rss2.xml" },

  // ── Finanzen ──
  { id: "nzz-finanzen", source: "NZZ", ressort: "finanzen", url: "https://www.nzz.ch/finanzen.rss" },
  { id: "tagi-wirtschaft", source: "Tages-Anzeiger", ressort: "finanzen", url: "https://partner-feeds.publishing.tamedia.ch/rss/tagesanzeiger/wirtschaft" },

  // ── Technologie ──
  { id: "nzz-technologie", source: "NZZ", ressort: "technologie", url: "https://www.nzz.ch/technologie.rss" },
  { id: "heise", source: "heise online", ressort: "technologie", url: "https://www.heise.de/rss/heise-atom.xml" },

  // ── Wissen ──
  { id: "nzz-wissenschaft", source: "NZZ", ressort: "wissen", url: "https://www.nzz.ch/wissenschaft.rss" },
  { id: "tagesschau-wissen", source: "Tagesschau", ressort: "wissen", url: "https://www.tagesschau.de/wissen/index~rss2.xml" },

  // ── Gesellschaft ──
  { id: "nzz-panorama", source: "NZZ", ressort: "gesellschaft", url: "https://www.nzz.ch/panorama.rss" },
  { id: "tagi-panorama", source: "Tages-Anzeiger", ressort: "gesellschaft", url: "https://partner-feeds.publishing.tamedia.ch/rss/tagesanzeiger/panorama" },
  { id: "watson", source: "watson", ressort: "gesellschaft", url: "https://www.watson.ch/api/1.0/rss/index.xml" },

  // ── Hintergrund ──
  { id: "nzz-meinung", source: "NZZ", ressort: "hintergrund", url: "https://www.nzz.ch/meinung.rss" },
  { id: "tagesschau-investigativ", source: "Tagesschau", ressort: "hintergrund", url: "https://www.tagesschau.de/investigativ/index~rss2.xml" },
];
