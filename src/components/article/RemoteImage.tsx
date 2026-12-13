"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

interface Props {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
  /** Wird gezeigt, wenn das Bild nicht geladen werden kann */
  fallback: React.ReactNode;
}

/**
 * Bild direkt vom Server des Verlags (nicht kopiert, nicht zwischengespeichert).
 * Ohne Referrer geladen; schlägt das Laden fehl, erscheint der Platzhalter.
 */
export function RemoteImage({ src, alt, priority, className, fallback }: Props) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Fehler, die vor dem Start von React passiert sind, nachträglich erkennen
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
    />
  );
}
