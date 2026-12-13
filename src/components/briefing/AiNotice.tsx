import { Sparkles } from "lucide-react";
import { cn, formatDateTime } from "@/lib/format";

/** Kennzeichnung: Diese Texte wurden von einer KI erstellt */
export function AiBadge({ className }: { className?: string }) {
  return (
    <span
      title="Automatisch von Claude (KI) zusammengefasst"
      className={cn("inline-flex items-center gap-1 border border-ink px-1.5 py-px font-sans text-[10px] font-semibold uppercase tracking-wider text-ink", className)}
    >
      <Sparkles className="h-3 w-3" aria-hidden />
      KI-Zusammenfassung
    </span>
  );
}

export function AiDisclaimer({ generatedAt, className }: { generatedAt: string | null; className?: string }) {
  return (
    <p className={cn("font-sans text-xs leading-relaxed text-muted", className)}>
      Automatisch erstellt von Claude (KI) aus Schlagzeilen und Anrissen der verlinkten Medien
      {generatedAt ? `, Stand ${formatDateTime(generatedAt)}` : ""}. Kann Fehler enthalten – massgeblich sind die
      Originalartikel.
    </p>
  );
}
