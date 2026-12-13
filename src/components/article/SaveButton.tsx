"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import type { RessortSlug } from "@/lib/types";
import { isArchived, subscribeArchive, toggleArchive } from "@/lib/archive";
import { cn } from "@/lib/format";

interface Props {
  slug: string;
  title: string;
  href: string;
  source?: string;
  ressort: RessortSlug;
  /** „icon“ = kleines Lesezeichen in Teasern, „full“ = Knopf mit Text auf der Artikelseite */
  variant?: "icon" | "full";
  className?: string;
}

export function SaveButton({ slug, title, href, source, ressort, variant = "icon", className }: Props) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isArchived(slug));
    sync();
    setReady(true);
    return subscribeArchive(sync);
  }, [slug]);

  const onClick = () => setSaved(toggleArchive({ articleSlug: slug, title, href, source, ressort }));
  const Icon = saved ? BookmarkCheck : Bookmark;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        disabled={!ready}
        className={cn(
          "inline-flex items-center gap-2 border px-3 py-1.5 font-sans text-xs font-medium transition-colors",
          saved ? "border-accent bg-accent text-white hover:bg-accent-dark" : "border-ink text-ink hover:bg-ink hover:text-white",
          className,
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
        {saved ? "Im Archiv gespeichert" : "Im Archiv speichern"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      disabled={!ready}
      title={saved ? "Aus dem Archiv entfernen" : "Im Archiv speichern"}
      aria-label={saved ? `«${title}» aus dem Archiv entfernen` : `«${title}» im Archiv speichern`}
      className={cn("-m-1.5 p-1.5 transition-colors", saved ? "text-accent" : "text-muted hover:text-ink", className)}
    >
      <Icon className="h-4 w-4" aria-hidden fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
