"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { TIME_ZONE } from "@/lib/format";

const dateFmt = new Intl.DateTimeFormat("de-CH", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const timeFmt = new Intl.DateTimeFormat("de-CH", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: TIME_ZONE,
});

/** Aktuelles Datum und Uhrzeit (Schweizer Zeit). Rendert erst im Browser, um Hydration-Abweichungen zu vermeiden. */
export function LiveClock({ compact = false }: { compact?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-2 font-sans text-xs text-graphite" aria-live="off">
      <Clock className="h-3.5 w-3.5 text-accent" aria-hidden />
      {now ? (
        <time dateTime={now.toISOString()} className="tabular-nums">
          {!compact && <span className="capitalize">{dateFmt.format(now)}</span>}
          {!compact && <span className="mx-1.5 text-rule">|</span>}
          <span className="font-medium text-ink">{timeFmt.format(now)}</span>
        </time>
      ) : (
        <span className="inline-block h-3 w-40 animate-pulse rounded bg-paper-soft" />
      )}
    </div>
  );
}
