/**
 * Erstellt einmal täglich eine Audiodatei «Das Wichtigste in Kürze» (MP3), ohne API-Schlüssel.
 *
 * 1. Bevorzugt: Microsoft-Edge-Vorlesestimme (edge-tts), Standard de-CH-LeniNeural (Schweizer Stimme, sehr natürlich).
 *    Das ist ein inoffizieller, kostenloser Zugang und kann sich ändern.
 * 2. Ausweichlösung: Piper mit der deutschen Stimme Thorsten (läuft vollständig lokal).
 *
 * Umgebungsvariablen (alle optional):
 *   PIPER_PYTHON   Python mit installiertem edge-tts und piper-tts (Standard: python3)
 *   EDGE_VOICE     Stimme für edge-tts (Standard: de-CH-LeniNeural)
 *   PIPER_MODEL    Pfad zum Piper-Stimmmodell (Standard: .piper/de_DE-thorsten-high.onnx)
 *
 * Schlägt alles fehl, bleibt die letzte Audiodatei bestehen; die Seite fällt dann auf die Sprachausgabe des Browsers zurück.
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { copyFile, mkdir, readFile, writeFile, access, rm, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const execFileP = promisify(execFile);

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SUMMARIES_FILE = path.join(ROOT, "src/lib/data/summaries.json");
const CACHE_DIR = path.join(ROOT, ".cache");
const CACHE_AUDIO = path.join(CACHE_DIR, "tagesmeldung.mp3");
const CACHE_META = path.join(CACHE_DIR, "tagesmeldung.json");
const TMP_TEXT = path.join(CACHE_DIR, "tagesmeldung.txt");
const TMP_WAV = path.join(CACHE_DIR, "tagesmeldung.wav");
const TMP_MP3 = path.join(CACHE_DIR, "tagesmeldung.new.mp3");
const PUBLIC_AUDIO_DIR = path.join(ROOT, "public/audio");
const PUBLIC_AUDIO = path.join(PUBLIC_AUDIO_DIR, "tagesmeldung.mp3");

const PYTHON = process.env.PIPER_PYTHON || "python3";
const EDGE_VOICE = process.env.EDGE_VOICE || "de-CH-LeniNeural";
const PIPER_MODEL = process.env.PIPER_MODEL || path.join(ROOT, ".piper/de_DE-thorsten-high.onnx");
const MAX_AGE_HOURS = 24;

const log = (msg) => console.log(`[audio] ${msg}`);

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function publishCached() {
  await mkdir(PUBLIC_AUDIO_DIR, { recursive: true });
  await copyFile(CACHE_AUDIO, PUBLIC_AUDIO);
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
  return segments.map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

function run(args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(PYTHON, args);
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`Exitcode ${code}: ${stderr.slice(-300)}`))));
    if (input !== undefined) child.stdin.end(input);
    else child.stdin.end();
  });
}

/** 1. Versuch: Microsoft-Edge-Stimme, schreibt direkt eine MP3-Datei */
async function speakEdge(text) {
  await writeFile(TMP_TEXT, text);
  await run(["-m", "edge_tts", "--voice", EDGE_VOICE, "--rate=-3%", "--file", TMP_TEXT, "--write-media", TMP_MP3]);
}

/** 2. Versuch: Piper (lokal), Ergebnis wird danach in MP3 umgewandelt */
async function speakPiper(lines) {
  await run(["-m", "piper", "-m", PIPER_MODEL, "-f", TMP_WAV, "--sentence-silence", "0.6"], lines.join("\n") + "\n");
  await execFileP("ffmpeg", ["-y", "-loglevel", "error", "-i", TMP_WAV, "-codec:a", "libmp3lame", "-b:a", "64k", TMP_MP3]);
  await rm(TMP_WAV, { force: true });
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });

  // Frische Audiodatei übernehmen: höchstens einmal täglich neu erzeugen
  if (await exists(CACHE_AUDIO)) {
    const meta = JSON.parse(await readFile(CACHE_META, "utf8").catch(() => "{}"));
    const ageHours = meta.createdAt ? (Date.now() - Date.parse(meta.createdAt)) / 3600000 : Infinity;
    if (ageHours < MAX_AGE_HOURS) {
      await publishCached();
      return log(`Aktuelle Audiodatei vom ${meta.createdAt} übernommen (${ageHours.toFixed(1)} h alt).`);
    }
  }

  let summaries;
  try {
    summaries = JSON.parse(await readFile(SUMMARIES_FILE, "utf8"));
  } catch {
    summaries = null;
  }
  if (!summaries?.topics?.length) {
    if (await exists(CACHE_AUDIO)) await publishCached();
    return log("Keine Zusammenfassungen vorhanden – keine neue Audiodatei.");
  }

  const lines = buildScript(summaries);
  const text = lines.join("\n");
  let voice = null;
  await rm(TMP_MP3, { force: true });
  try {
    await speakEdge(text);
    voice = `edge-tts ${EDGE_VOICE}`;
  } catch (e) {
    log(`edge-tts fehlgeschlagen (${e.message.split("\n")[0]}), es wird Piper versucht.`);
    try {
      if (!(await exists(PIPER_MODEL))) throw new Error(`Stimmmodell fehlt: ${PIPER_MODEL}`);
      await speakPiper(lines);
      voice = "piper de_DE-thorsten-high";
    } catch (e2) {
      log(`Fehler bei der Audiodatei: ${e2.message}`);
      if (await exists(CACHE_AUDIO)) await publishCached();
      return;
    }
  }

  // Erst jetzt die alte Datei ersetzen – nie eine halb fertige übernehmen
  await rename(TMP_MP3, CACHE_AUDIO);
  const bytes = (await readFile(CACHE_AUDIO)).length;
  await writeFile(CACHE_META, JSON.stringify({ createdAt: new Date().toISOString(), voice, bytes }, null, 2));
  await rm(TMP_TEXT, { force: true });
  await publishCached();
  log(`Audiodatei erstellt mit ${voice}: ${lines.length} Abschnitte, ${(bytes / 1024).toFixed(0)} KB.`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
