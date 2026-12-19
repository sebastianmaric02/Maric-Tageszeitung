import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { getSummaries } from "@/lib/articles";
import { Container } from "@/components/ui/Container";
import { SummaryCard } from "@/components/briefing/SummaryCard";
import { AiDisclaimer } from "@/components/briefing/AiNotice";
import { DailyAudio } from "@/components/briefing/DailyAudio";
import { speechParagraphs } from "@/components/briefing/BriefingSection";

export const metadata: Metadata = { title: "Das Wichtigste in Kürze" };

export default async function KurzPage() {
  const { topics, generatedAt } = await getSummaries();
  return (
    <Container className="pt-10">
      <header className="border-b border-ink pb-6">
        <p className="flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          KI-Zusammenfassungen
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">Das Wichtigste in Kürze</h1>
        <AiDisclaimer generatedAt={generatedAt} className="mt-4 max-w-2xl text-sm" />
        <DailyAudio paragraphs={speechParagraphs(topics)} className="mt-6" />
      </header>

      {topics.length === 0 ? (
        <div className="mt-10 max-w-2xl border border-dashed border-rule bg-paper-soft p-6 font-serif text-lg text-graphite">
          Im Moment sind keine Zusammenfassungen vorhanden. Sie werden beim Bau der Website automatisch erstellt, sobald ein
          Claude-API-Schlüssel hinterlegt ist.
        </div>
      ) : (
        <div className="mx-auto mt-10 max-w-3xl divide-y divide-rule">
          {topics.map((t) => (
            <SummaryCard key={t.id} topic={t} variant="full" className="py-10 first:pt-0" />
          ))}
        </div>
      )}
    </Container>
  );
}
