import Link from "next/link";
import type { Article } from "@/lib/types";
import { getRessort } from "@/lib/ressorts";
import { DemoBadge } from "./DemoBadge";
import { SourceBadge } from "./SourceBadge";

export function Kicker({ article, withRessort = true }: { article: Article; withRessort?: boolean }) {
  const ressort = getRessort(article.ressort);
  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-2">
      {article.external && <SourceBadge source={article.external.source} />}
      {withRessort && ressort && (
        <Link href={`/${ressort.slug}`} className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-accent hover:underline">
          {ressort.name}
        </Link>
      )}
      {article.isDemo && <DemoBadge />}
    </div>
  );
}
