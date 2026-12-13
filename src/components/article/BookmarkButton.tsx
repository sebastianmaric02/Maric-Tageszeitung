"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { isArchived, subscribeArchive, toggleArchive } from "@/lib/archive";
import { cn } from "@/lib/format";

export function BookmarkButton({ slug, className }: { slug: string; className?: string }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isArchived(slug));
    sync();
    setReady(true);
    return subscribeArchive(sync);
  }, [slug]);

  return (
    <button
      type="button"
      onClick={() => setSaved(toggleArchive(slug))}
      aria-pressed={saved}
      disabled={!ready}
      className={cn(
        "inline-flex items-center gap-2 border px-3 py-1.5 font-sans text-xs font-medium transition-colors",
        saved ? "border-accent bg-accent text-white hover:bg-accent-dark" : "border-ink text-ink hover:bg-ink hover:text-white",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
      {saved ? "Im Archiv gespeichert" : "Im Archiv speichern"}
    </button>
  );
}
