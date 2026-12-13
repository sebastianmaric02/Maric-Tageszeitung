import { Container } from "@/components/ui/Container";
import { BreakingNewsTicker } from "./BreakingNewsTicker";
import { LiveClock } from "./LiveClock";
import { Logo } from "./Logo";
import { MainNav } from "./MainNav";

export function SiteHeader() {
  return (
    <header className="bg-paper">
      <Container>
        <div className="flex items-center justify-between gap-4 border-b border-rule py-2">
          <div className="hidden sm:block">
            <LiveClock />
          </div>
          <div className="sm:hidden">
            <LiveClock compact />
          </div>
          <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-muted">Persönliche Ausgabe</p>
        </div>
        <div className="py-6 text-center sm:py-9">
          <Logo />
        </div>
        <MainNav />
      </Container>
      <BreakingNewsTicker />
    </header>
  );
}
