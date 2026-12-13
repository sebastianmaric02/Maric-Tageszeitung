import { Info } from "lucide-react";

/** Permanenter Hinweis: Die Website zeigt ausschliesslich Beispieldaten. */
export function DemoNotice() {
  return (
    <div role="note" className="bg-ink font-sans text-[11px] leading-tight tracking-wide text-white sm:text-xs">
      <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-2 px-4 py-1.5 text-center">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>
          <strong className="font-semibold">Entwicklungsversion:</strong> Alle Inhalte sind frei erfundene
          Beispieldaten – keine echten Nachrichten.
        </span>
      </div>
    </div>
  );
}
