import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-accent">Fehler 404</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-ink sm:text-5xl">Diese Seite wurde nicht gefunden</h1>
      <p className="mx-auto mt-4 max-w-xl font-serif text-lg text-graphite">
        Der Artikel oder das Ressort existiert nicht oder wurde verschoben.
      </p>
      <Link href="/" className="mt-8 inline-block border border-ink px-5 py-2.5 font-sans text-sm font-medium hover:bg-ink hover:text-white">
        Zur Startseite
      </Link>
    </Container>
  );
}
