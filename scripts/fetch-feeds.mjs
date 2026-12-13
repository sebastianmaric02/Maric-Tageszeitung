/**
 * Lädt die RSS-Feeds aus feed-sources.mjs und schreibt
 * src/lib/data/live-feed.json. Wird vor jedem Bau auf GitHub ausgeführt.
 *
 *   npm run feeds
 *
 * Bricht nie mit Fehler ab: Fällt eine Quelle aus, wird sie übersprungen.
 * Fallen alle aus, bleibt die Datei leer und die Website zeigt die Beispieldaten.
 */

import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";
import { FEED_SOURCES } from "./feed-sources.mjs";

const OUTPUT = new URL("../src/lib/data/live-feed.json", import.meta.url);
const MAX_AGE_HOURS = 72;
const MAX_PER_SOURCE = 25;
const EXCERPT_LENGTH = 260;
const TIMEOUT_MS = 15000;
const IN_ACTIONS = process.env.GITHUB_ACTIONS === "true";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  textNodeName: "#text",
  trimValues: true,
  processEntities: true,
  htmlEntities: true,
  // manche Feeds enthalten unescaptes HTML in der Beschreibung
  unpairedTags: ["br", "hr", "img", "input", "wbr"],
  maxNestedTags: 1000,
});

const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function text(v) {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object" && "#text" in v) return String(v["#text"]);
  return "";
}

const NAMED = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", laquo: "«", raquo: "»", ndash: "–", mdash: "—", hellip: "…", shy: "" };

function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

export function cleanText(html) {
  return decodeEntities(String(html).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function truncate(s, n) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  return cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : n).replace(/[,;:.\s]+$/, "") + " …";
}

function atomLink(link) {
  const links = asArray(link);
  const alt = links.find((l) => typeof l === "object" && (!l["@rel"] || l["@rel"] === "alternate"));
  if (alt) return alt["@href"];
  return typeof links[0] === "string" ? links[0] : links[0]?.["@href"];
}

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i;

function normalizeImageUrl(u) {
  if (!u || typeof u !== "string") return null;
  const url = u.trim().startsWith("//") ? `https:${u.trim()}` : u.trim();
  return /^https:\/\//.test(url) ? url : null;
}

/**
 * Sucht das Vorschaubild, das der Verlag selbst im Feed mitliefert:
 * <enclosure>, <media:content>, <media:thumbnail>, Atom-Enclosure
 * oder – als letzte Möglichkeit – das erste <img> in der Beschreibung.
 * Bei mehreren Varianten wird die breiteste gewählt.
 */
export function pickImage(entry, htmlParts = []) {
  const candidates = [];
  const add = (url, width = 0) => {
    const u = normalizeImageUrl(url);
    if (u) candidates.push({ url: u, width: Number(width) || 0 });
  };

  for (const enc of asArray(entry.enclosure)) {
    const type = String(enc?.["@type"] ?? "");
    if (enc?.["@url"] && (type.startsWith("image") || (!type && IMAGE_EXT.test(enc["@url"])))) add(enc["@url"], enc["@width"]);
  }
  const media = [
    ...asArray(entry["media:content"]),
    ...asArray(entry["media:group"]).flatMap((g) => asArray(g?.["media:content"])),
  ];
  for (const m of media) {
    const url = m?.["@url"];
    if (!url) continue;
    const type = String(m["@type"] ?? "");
    const medium = String(m["@medium"] ?? "");
    if (medium === "image" || type.startsWith("image") || (!medium && !type && IMAGE_EXT.test(url)) || (!medium && !type)) {
      add(url, m["@width"]);
    }
  }
  for (const t of [
    ...asArray(entry["media:thumbnail"]),
    ...asArray(entry["media:group"]).flatMap((g) => asArray(g?.["media:thumbnail"])),
  ]) {
    add(t?.["@url"], t?.["@width"]);
  }
  for (const l of asArray(entry.link)) {
    if (typeof l === "object" && l["@rel"] === "enclosure" && String(l["@type"] ?? "").startsWith("image")) add(l["@href"]);
  }
  if (candidates.length === 0) {
    for (const html of htmlParts) {
      const m = /<img[^>]+src=["']([^"']+)["']/i.exec(String(html ?? ""));
      if (m) {
        add(decodeEntities(m[1]));
        break;
      }
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.width - a.width);
  return candidates[0].url;
}

/** Wandelt RSS 2.0, RDF/RSS 1.0 und Atom in ein einheitliches Format um */
export function parseFeed(xml) {
  const doc = parser.parse(xml);
  if (doc.rss?.channel) {
    return asArray(doc.rss.channel.item).map((i) => ({
      title: text(i.title),
      link: text(i.link) || (typeof i.guid === "object" ? text(i.guid) : text(i.guid)),
      summary: text(i.description) || text(i["content:encoded"]),
      date: text(i.pubDate) || text(i["dc:date"]),
      image: pickImage(i, [text(i.description), text(i["content:encoded"])]),
    }));
  }
  if (doc["rdf:RDF"]) {
    return asArray(doc["rdf:RDF"].item).map((i) => ({
      title: text(i.title),
      link: text(i.link),
      summary: text(i.description),
      date: text(i["dc:date"]),
      image: pickImage(i, [text(i.description)]),
    }));
  }
  if (doc.feed) {
    return asArray(doc.feed.entry).map((e) => ({
      title: text(e.title),
      link: atomLink(e.link) ?? "",
      summary: text(e.summary) || text(e.content),
      date: text(e.published) || text(e.updated),
      image: pickImage(e, [text(e.content), text(e.summary)]),
    }));
  }
  throw new Error("Unbekanntes Feed-Format");
}

async function fetchSource(src) {
  const res = await fetch(src.url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "User-Agent": "MaricTageszeitung/1.0 (privater RSS-Leser)",
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = parseFeed(await res.text());
  const minTime = Date.now() - MAX_AGE_HOURS * 3600 * 1000;

  return raw
    .map((r) => {
      const time = Date.parse(r.date);
      const title = cleanText(r.title);
      const url = r.link?.trim();
      if (!title || !url || !/^https?:\/\//.test(url) || Number.isNaN(time)) return null;
      return {
        id: createHash("sha1").update(url).digest("hex").slice(0, 12),
        title,
        excerpt: truncate(cleanText(r.summary ?? ""), EXCERPT_LENGTH),
        url,
        source: src.source,
        sourceId: src.id,
        ressort: src.ressort,
        publishedAt: new Date(time).toISOString(),
        imageUrl: r.image ?? null,
      };
    })
    .filter((x) => x && Date.parse(x.publishedAt) >= minTime && Date.parse(x.publishedAt) <= Date.now() + 3600 * 1000)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_PER_SOURCE);
}

async function main() {
  const results = await Promise.all(
    FEED_SOURCES.map(async (src) => {
      try {
        const items = await fetchSource(src);
        return { src, items, error: null };
      } catch (e) {
        return { src, items: [], error: e instanceof Error ? e.message : String(e) };
      }
    }),
  );

  const seen = new Set();
  const items = [];
  for (const { items: list } of results) {
    for (const it of list) {
      if (seen.has(it.url)) continue;
      seen.add(it.url);
      items.push(it);
    }
  }
  items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const sources = results.map(({ src, items: list, error }) => ({
    id: src.id,
    source: src.source,
    ressort: src.ressort,
    ok: !error,
    count: list.length,
    images: list.filter((i) => i.imageUrl).length,
    error,
  }));

  const lines = sources.map(
    (s) => `${s.ok && s.count > 0 ? "OK " : "-- "} ${s.id}: ${s.ok ? `${s.count} Meldungen, ${s.images} mit Bild` : `FEHLER ${s.error}`}`,
  );
  const total = `Gesamt: ${items.length} Meldungen aus ${sources.filter((s) => s.count > 0).length} von ${sources.length} Quellen`;
  console.log([...lines, total].join("\n"));
  // Eine einzige Zusammenfassung als Annotation (GitHub zeigt nur wenige Annotationen pro Schritt)
  if (IN_ACTIONS) console.log(`::notice title=Nachrichtenquellen::${[total, ...lines].join("%0A")}`);

  await writeFile(OUTPUT, JSON.stringify({ generatedAt: new Date().toISOString(), sources, items }, null, 2) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error("Feeds konnten nicht geladen werden:", e);
    process.exitCode = 0;
  });
}
