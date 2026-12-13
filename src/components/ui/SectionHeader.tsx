import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}

export function SectionHeader({ title, href, linkLabel = "Alle Artikel", id }: Props) {
  return (
    <div className="section-rule mb-6 flex items-baseline justify-between gap-4 pt-3">
      <h2 id={id} className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
        {title}
      </h2>
      {href && (
        <Link href={href} className="group inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold uppercase tracking-wider text-accent">
          {linkLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
