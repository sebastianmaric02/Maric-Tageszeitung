import Link from "next/link";
import { Zap } from "lucide-react";
import { getBreakingNews, isLiveMode } from "@/lib/articles";
import { formatSmartTime } from "@/lib/format";
import { Container } from "@/components/ui/Container";

export async function BreakingNewsTicker() {
  const items = await getBreakingNews();
  if (items.length === 0) return null;

  // Liste doppelt rendern für nahtlosen Endlos-Lauf
  const loop = [...items, ...items];

  return (
    <section aria-label="Eilmeldungen" className="border-b border-rule bg-accent-soft">
      <Container className="flex items-stretch">
        <div className="flex shrink-0 items-center gap-1.5 bg-accent px-3 py-2 font-sans text-[11px] font-bold uppercase tracking-widest text-white sm:px-4">
          <Zap className="h-3.5 w-3.5" aria-hidden />
          {isLiveMode() ? "Neueste" : "Eilmeldung"}
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-accent-soft to-transparent" aria-hidden />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-accent-soft to-transparent" aria-hidden />
          <ul className="animate-ticker flex w-max items-center gap-10 py-2 pl-4">
            {loop.map((item, i) => (
              <li key={`${item.id}-${i}`} aria-hidden={i >= items.length || undefined} className="flex items-center gap-2 whitespace-nowrap font-sans text-[13px]">
                <time dateTime={item.time} className="font-semibold tabular-nums text-accent">
                  {formatSmartTime(item.time)}
                </time>
                {item.href?.startsWith("http") ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" tabIndex={i >= items.length ? -1 : undefined} className="text-ink hover:underline">
                    {item.text}
                  </a>
                ) : item.href ? (
                  <Link href={item.href} tabIndex={i >= items.length ? -1 : undefined} className="text-ink hover:underline">
                    {item.text}
                  </Link>
                ) : (
                  <span className="text-ink">{item.text}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
