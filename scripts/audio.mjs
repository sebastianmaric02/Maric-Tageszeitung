/**
 * Erstellt einmal täglich eine Audiodatei «Das Wichtigste in Kürze».
 * Sprachausgabe: Piper (Open Source, läuft lokal, kein Schlüssel nötig)
 * mit der deutschen Stimme Thorsten. ffmpeg wandelt das Ergebnis in MP3 um.
 *
 * Umgebungsvariablen (alle optional):
 *   PIPER_PYTHON   Python mit installiertem piper-tts (Standard: python3)
 *   PIPER_MODEL    Pfad zum Stimmmodell (Standard: .piper/de_DE-thorsten-high.onnx)
 *
 * Fehlt das Modell oder schlägt etwas fehl, bleibt die letzte Audiodatei bestehen;
 * die Seite fällt dann auf die Sprachausgabe des Browsers zurück.
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { copyFile, mkdir, readFile, writeFile, access, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const execFileP = promisify(execFile);

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SUMMARIES_FILE = path.join(ROOT, "src/lib/data/summaries.json");
const CACHE_DIR = path.join(ROOT, ".cache");
const CACHE_AUDIO = path.join(CACHE_DIR, "tagesmeldung.mp3");
const CACHE_META = path.join(CACHE_DIR, "tagesmeldung.json");
const PUBLIC_AUDIO_DIR = path.join(ROOT, "public/audio");
const PUBLIC_AUDIO = path.join(PUBLIC_AUDIO_DIR, "tagesmeldung.mp3");

const PIPER_PYTHON = process.env.PIPER_PYTHON || "python3";
const MODEL = process.env.PIPER_MODEL || path.join(ROOT, ".piper/de_DE-thorsten-high.onnx");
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
  // Piper spricht jede Zeile als eigenen Abschnitt
  return segments.map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

function runPiper(lines, wavFile) {
  return new Promise((resolve, reject) => {
    const child = spawn(PIPER_PYTHON, ["-m", "piper", "-m", MODEL, "-f", wavFile, "--sentence-silence", "0.6"]);
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`piper Exitcode ${code}: ${stderr.slice(-300)}`))));
    child.stdin.end(lines.join("\n") + "\n");
  });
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

  if (!(await exists(MODEL))) {
    if (await exists(CACHE_AUDIO)) await publishCached();
    return log(`Stimmmodell fehlt (${MODEL}) – ${(await exists(CACHE_AUDIO)) ? "letzte Audiodatei bleibt bestehen." : "keine Audiodatei."}`);
  }

  const wav = path.join(CACHE_DIR, "tagesmeldung.wav");
  try {
    const summaries = JSON.parse(await readFile(SUMMARIES_FILE, "utf8"));
    if (!summaries.topics?.length) return log("Keine Zusammenfassungen vorhanden – keine Audiodatei.");

    const lines = buildScript(summaries);
    await runPiper(lines, wav);
    await execFileP("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "64k", CACHE_AUDIO]);
    await rm(wav, { force: true });

    const bytes = (await readFile(CACHE_AUDIO)).length;
    await writeFile(CACHE_META, JSON.stringify({ createdAt: new Date().toISOString(), voice: "de_DE-thorsten-high", bytes }, null, 2));
    await publishCached();
    log(`Audiodatei erstellt: ${lines.length} Abschnitte, ${(bytes / 1024).toFixed(0)} KB.`);
  } catch (e) {
    log(`Fehler bei der Audiodatei: ${e.message}`);
    if (await exists(CACHE_AUDIO)) await publishCached();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
