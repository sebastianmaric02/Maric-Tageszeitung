import type { Metadata } from "next";
import { getArticleSummaries } from "@/lib/articles";
import { Container } from "@/components/ui/Container";
import { ArchiveSection } from "@/components/home/ArchiveSection";

export const metadata: Metadata = { title: "Persönliches Nachrichtenarchiv" };

export default async function ArchivePage() {
  const summaries = await getArticleSummaries();
  return (
    <Container className="pt-10">
      <header className="border-b border-ink pb-6">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-accent">Privat</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">Persönliches Nachrichtenarchiv</h1>
        <p className="mt-3 max-w-2xl font-serif text-lg italic text-graphite">
          Ihre gespeicherten Artikel. In Phase 1 lokal im Browser abgelegt, später sicher in Supabase.
        </p>
      </header>
      <div className="mt-10">
        <ArchiveSection summaries={summaries} showHeader={false} />
      </div>
    </Container>
  );
}
