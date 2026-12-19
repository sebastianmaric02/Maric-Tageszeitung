import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SummaryTopic } from "@/lib/types";
import { AiDisclaimer } from "./AiNotice";
import { SummaryCard } from "./SummaryCard";
import { DailyAudio } from "./DailyAudio";

/** Text zum Vorlesen: Schlagzeile und Zusammenfassung je Thema */
export function speechParagraphs(topics: SummaryTopic[]): string[] {
  return topics.map((t) => `${t.headline}. ${t.summary}`);
}

interface Props {
  topics: SummaryTopic[];
  generatedAt: string | null;
  title?: string;
  limit?: number;
}

/** «Das Wichtigste in Kürze» auf Start- und Ressortseiten */
export function BriefingSection({ topics, generatedAt, title = "Das Wichtigste in Kürze", limit = 4 }: Props) {
  if (topics.length === 0) return null;
  const shown = topics.slice(0, limit);
  return (
    <section aria-labelledby="briefing-title" className="mt-14 bg-paper-soft px-5 py-8 sm:px-8">
      <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-ink pb-3">
        <h2 id="briefing-title" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
          <Sparkles className="h-5 w-5 text-accent" aria-hidden />
          {title}
        </h2>
        <Link href="/kurz/" className="group inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold uppercase tracking-wider text-accent">
          Alle Themen
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
      <DailyAudio paragraphs={speechParagraphs(shown)} className="mb-8" />
      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
        {shown.map((t) => (
          <SummaryCard key={t.id} topic={t} />
        ))}
      </div>
      <AiDisclaimer generatedAt={generatedAt} className="mt-8" />
    </section>
  );
}
