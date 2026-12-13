import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SummaryTopic } from "@/lib/types";
import { getRessort } from "@/lib/ressorts";
import { cn, formatSmartTime } from "@/lib/format";
import { ArticleImage } from "@/components/article/ArticleImage";
import { SaveButton } from "@/components/article/SaveButton";
import { AiBadge } from "./AiNotice";

interface Props {
  topic: SummaryTopic;
  /** „full“ mit Bild und Stichpunkten (Seite /kurz), „compact“ für die Startseite */
  variant?: "full" | "compact";
  className?: string;
}

/** Ein Thema aus «Das Wichtigste in Kürze» – direkt auf der Seite lesbar */
export function SummaryCard({ topic, variant = "compact", className }: Props) {
  const ressort = getRessort(topic.ressort);
  const image = topic.sources.find((s) => s.imageUrl);
  const full = variant === "full";

  return (
    <article id={topic.id} className={cn("scroll-mt-6", className)}>
      {full && image?.imageUrl && (
        <div className="mb-4">
          <ArticleImage image={{ src: image.imageUrl, alt: image.title, credit: `Bild: ${image.source}`, tone: "paper" }} ratio="wide" />
        </div>
      )}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <AiBadge />
        {ressort && (
          <Link href={`/${ressort.slug}`} className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-accent hover:underline">
            {ressort.name}
          </Link>
        )}
        <time dateTime={topic.publishedAt} className="font-sans text-xs text-muted">
          {formatSmartTime(topic.publishedAt)}
        </time>
        <SaveButton
          slug={`kurz-${topic.id}`}
          title={topic.headline}
          href={`/kurz/#${topic.id}`}
          source="KI-Zusammenfassung"
          ressort={topic.ressort}
          className="ml-auto"
        />
      </div>
      <h3 className={cn("font-display font-bold leading-tight text-ink", full ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl")}>
        {topic.headline}
      </h3>
      <p className={cn("mt-3 font-serif leading-relaxed text-ink", full ? "text-[18px]" : "text-[16px]")}>{topic.summary}</p>

      {full && topic.keyPoints.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-l-2 border-accent pl-4 font-serif text-[16px] text-graphite">
          {topic.keyPoints.map((k, i) => (
            <li key={i}>{k}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-rule pt-3">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-widest text-muted">
          {topic.sources.length === 1 ? "Quelle" : `${topic.sources.length} Quellen`}
        </p>
        <ul className="mt-1.5 space-y-1">
          {(full ? topic.sources : topic.sources.slice(0, 3)).map((s) => (
            <li key={s.id} className="font-sans text-[13px] leading-snug">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline text-graphite hover:text-accent">
                <span className="font-semibold text-ink group-hover:text-accent">{s.source}:</span> {s.title}
                <ArrowUpRight className="ml-0.5 inline h-3.5 w-3.5" aria-label="(öffnet den Originalartikel)" />
              </a>
            </li>
          ))}
          {!full && topic.sources.length > 3 && (
            <li className="font-sans text-[13px]">
              <Link href={`/kurz/#${topic.id}`} className="text-accent hover:underline">
                und {topic.sources.length - 3} weitere
              </Link>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
