import Link from "next/link";
import { cn } from "@/lib/format";

export function Logo({ size = "lg", className }: { size?: "sm" | "lg"; className?: string }) {
  return (
    <Link href="/" aria-label="MARIC TAGESZEITUNG – zur Startseite" className={cn("inline-block text-center", className)}>
      <span
        className={cn(
          "block font-display font-bold uppercase leading-none tracking-[0.04em] text-ink",
          size === "lg" ? "text-[2rem] sm:text-5xl lg:text-[4.25rem]" : "text-xl sm:text-2xl",
        )}
      >
        Maric <span className="text-accent">·</span> Tageszeitung
      </span>
      {size === "lg" && (
        <span className="mt-2 block font-serif text-xs italic tracking-wide text-graphite sm:mt-3 sm:text-base">
          Unabhängig. Informiert. Hintergründig.
        </span>
      )}
    </Link>
  );
}
