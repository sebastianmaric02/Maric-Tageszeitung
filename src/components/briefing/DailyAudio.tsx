import { existsSync } from "node:fs";
import path from "node:path";
import { Headphones } from "lucide-react";
import { ReadAloud } from "./ReadAloud";

/**
 * Tagesmeldung als Audiodatei (wird täglich von scripts/audio.mjs erstellt).
 * Fehlt die Datei, wird stattdessen die Sprachausgabe des Browsers angeboten.
 */
export function DailyAudio({ paragraphs, className = "" }: { paragraphs: string[]; className?: string }) {
  const file = path.join(process.cwd(), "public", "audio", "tagesmeldung.mp3");
  if (!existsSync(file)) return <ReadAloud paragraphs={paragraphs} className={className} />;

  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <div className={`border border-rule bg-paper p-4 ${className}`}>
      <p className="mb-3 flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wider text-accent">
        <Headphones className="h-4 w-4" aria-hidden />
        Zum Anhören
      </p>
      <audio controls preload="metadata" src={`${base}/audio/tagesmeldung.mp3`} className="w-full" aria-label="Das Wichtigste in Kürze als Audio">
        Ihr Browser kann diese Audiodatei nicht abspielen.
      </audio>
    </div>
  );
}
