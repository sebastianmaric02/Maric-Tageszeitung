import { Info } from "lucide-react";
import { getFeedMeta } from "@/lib/articles";
import { formatDateTime, formatSmartTime } from "@/lib/format";

/**
 * Hinweisleiste ganz oben:
 *  – Live-Betrieb: Herkunft der Meldungen und Stand der Ausgabe
 *  – sonst: Hinweis auf Beispieldaten
 */
export async function DemoNotice() {
  const meta = await getFeedMeta();
  return (
    <div role="note" className="bg-ink font-sans text-[11px] leading-tight tracking-wide text-white sm:text-xs">
      <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-2 px-4 py-1.5 text-center">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {meta.live && meta.generatedAt ? (
          <>
            <span className="sm:hidden">
              <strong className="font-semibold">Stand {formatSmartTime(meta.generatedAt)}</strong> · Schlagzeilen aus
              RSS-Feeds, Volltexte bei den Verlagen
            </span>
            <span className="hidden sm:inline">
              <strong className="font-semibold">Stand {formatDateTime(meta.generatedAt)}:</strong> Schlagzeilen aus den
              RSS-Feeds von {meta.sources.join(", ")} – Volltexte bei den Verlagen.
            </span>
          </>
        ) : (
          <span>
            <strong className="font-semibold">Entwicklungsversion:</strong> Alle Inhalte sind frei erfundene
            Beispieldaten – keine echten Nachrichten.
          </span>
        )}
      </div>
    </div>
  );
}
