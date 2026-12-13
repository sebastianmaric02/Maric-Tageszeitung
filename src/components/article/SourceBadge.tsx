import { cn } from "@/lib/format";

/** Kennzeichnet die Herkunft einer Fremdmeldung, z. B. „NZZ“ */
export function SourceBadge({ source, className }: { source: string; className?: string }) {
  return (
    <span
      title={`Meldung von ${source} – Volltext beim Verlag`}
      className={cn("inline-flex items-center bg-ink px-1.5 py-px font-sans text-[10px] font-semibold uppercase tracking-wider text-white", className)}
    >
      {source}
    </span>
  );
}
