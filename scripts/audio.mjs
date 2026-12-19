/**
 * Erstellt einmal täglich eine Audiodatei «Das Wichtigste in Kürze»
 * mit der Google Cloud Text-to-Speech API (natürliche deutsche Stimme).
 *
 * Umgebungsvariablen:
 *   GOOGLE_TTS_API_KEY   API-Schlüssel (nur für Text-to-Speech freigegeben)
 *   GOOGLE_TTS_VOICE     Stimme (Standard: de-DE-Neural2-F)
 *
 * Ohne Schlüssel oder bei Fehlern bleibt die letzte Audiodatei bestehen,
 * die Seite fällt dann auf die Sprachausgabe des Browsers zurück.
 */
import { copyFile, mkdir, readFile, writeFile, access } from "node:fs/promises";

const SUMMARIES_FILE = new URL("../src/lib/data/summaries.json", import.meta.url);
const CACHE_DIR = new URL("../.cache/", import.meta.url);
const CACHE_AUDIO = new URL("tagesmeldung.mp3", CACHE_DIR);
const CACHE_META = new URL("tagesmeldung.json", CACHE_DIR);
const PUBLIC_AUDIO_DIR = new URL("../public/audio/", import.meta.url);
const PUBLIC_AUDIO = new URL("tagesmeldung.mp3", PUBLIC_AUDIO_DIR);

const API_KEY = process.env.GOOGLE_TTS_API_KEY;
const VOICE = process.env.GOOGLE_TTS_VOICE || "de-DE-Neural2-F";
const ENDPOINT = process.env.GOOGLE_TTS_ENDPOINT || "https://texttospeech.googleapis.com/v1/text:synthesize";
const MAX_AGE_HOURS = 24;
const MAX_BYTES = 4500; // API-Grenze: 5000 Bytes pro Anfrage

const log = (msg) => console.log(`[audio] ${msg}`);

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

async function publishCached() {
  await mkdir(PUBLIC_AUDIO_DIR, { recursive: true });
  await copyFile(CACHE_AUDIO, PUBLIC_AUDIO);
}

/** Zerlegt zu langen Text an Satzgrenzen, damit jede Anfrage unter dem Limit bleibt. */
export function splitText(text, max = MAX_BYTES) {
  const parts = [];
  let current = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (Buffer.byteLength(candidate, "utf8") > max && current) {
      parts.push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);
  return parts;
}

/** Baut den gesprochenen Text: Einleitung, dann Schlagzeile und Zusammenfassung je Thema. */
export function buildScript(summaries) {
  const date = new Date(summaries.generatedAt).toLocaleDateString("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Zurich",
  });
  const segments = [`Das Wichtigste in Kürze, ${date}.`];
  for (const t of summaries.topics) {
    segments.push(`${t.headline}. ${t.summary}`);
  }
  segments.push("Das war das Wichtigste in Kürze. Die Zusammenfassungen sind KI-generiert; massgeblich sind die Originalartikel.");
  return segments.flatMap((s) => splitText(s));
}

async function synthesize(text) {
  const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: "de-DE", name: VOICE },
      audioConfig: { audioEncoding: "MP3", speakingRate: 1.0 },
    }),
  });
  if (!res.ok) throw new Error(`Google TTS HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  return Buffer.from(json.audioContent, "base64");
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });

  // Frische Audiodatei aus dem Zwischenspeicher übernehmen (höchstens einmal täglich neu erzeugen)
  if (await exists(CACHE_AUDIO)) {
    const meta = JSON.parse(await readFile(CACHE_META, "utf8").catch(() => "{}"));
    const ageHours = meta.createdAt ? (Date.now() - Date.parse(meta.createdAt)) / 3600000 : Infinity;
    if (ageHours < MAX_AGE_HOURS) {
      await publishCached();
      return log(`Aktuelle Audiodatei vom ${meta.createdAt} übernommen (${ageHours.toFixed(1)} h alt).`);
    }
  }

  if (!API_KEY) {
    if (await exists(CACHE_AUDIO)) {
      await publishCached();
      return log("Kein GOOGLE_TTS_API_KEY gesetzt – letzte Audiodatei bleibt bestehen.");
    }
    return log("Kein GOOGLE_TTS_API_KEY gesetzt – keine Audiodatei.");
  }

  try {
    const summaries = JSON.parse(await readFile(SUMMARIES_FILE, "utf8"));
    if (!summaries.topics?.length) return log("Keine Zusammenfassungen vorhanden – keine Audiodatei.");

    const chunks = [];
    for (const text of buildScript(summaries)) chunks.push(await synthesize(text));
    // MP3-Abschnitte lassen sich direkt aneinanderhängen
    const audio = Buffer.concat(chunks);

    await writeFile(CACHE_AUDIO, audio);
    await writeFile(CACHE_META, JSON.stringify({ createdAt: new Date().toISOString(), voice: VOICE, bytes: audio.length }, null, 2));
    await publishCached();
    log(`Audiodatei erstellt: ${chunks.length} Abschnitte, ${(audio.length / 1024).toFixed(0)} KB, Stimme ${VOICE}.`);
  } catch (e) {
    log(`Fehler bei der Audiodatei: ${e.message}`);
    if (await exists(CACHE_AUDIO)) await publishCached();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
