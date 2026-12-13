import { cn } from "@/lib/format";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      title="Frei erfundener Beispielinhalt"
      className={cn(
        "inline-flex items-center border border-accent/40 px-1.5 py-px font-sans text-[10px] font-semibold uppercase tracking-wider text-accent",
        className,
      )}
    >
      Beispiel
    </span>
  );
}
