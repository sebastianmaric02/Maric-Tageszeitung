import Link from "next/link";
import { RESSORTS } from "@/lib/ressorts";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t-4 border-double border-ink bg-paper-soft">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo size="sm" className="text-left" />
            <p className="mt-3 max-w-sm font-serif text-sm italic text-graphite">
              Unabhängig. Informiert. Hintergründig.
            </p>
            <p className="mt-4 max-w-sm font-sans text-xs leading-relaxed text-muted">
              Persönliche Nachrichtenübersicht. Schlagzeilen, Anrisse und Vorschaubilder stammen aus den öffentlichen RSS-Feeds
              der jeweiligen Medien und werden direkt von deren Servern geladen; alle Rechte an den Inhalten liegen bei den Verlagen. Ein Klick führt zum Originalartikel.
            </p>
          </div>
          <nav aria-label="Ressorts in der Fusszeile">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-ink">Ressorts</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {RESSORTS.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${r.slug}`} className="font-serif text-[15px] text-graphite hover:text-accent">
                    {r.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/archiv" className="font-serif text-[15px] text-graphite hover:text-accent">
                  Persönliches Archiv
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-rule pt-6 font-sans text-xs text-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} MARIC TAGESZEITUNG · Privatausgabe</span>
          <span>Version 0.1 · Entwicklungsphase 1</span>
        </div>
      </Container>
    </footer>
  );
}
