import { Clock, ExternalLink } from "lucide-react";
import type { Article } from "@/lib/types";
import { formatDate, formatSmartTime, formatTime, readingTime, cn } from "@/lib/format";
import { SaveButton } from "./SaveButton";
import { articleHref } from "@/lib/articles";

export function ArticleMeta({
  article,
  showDate = false,
  withSave = true,
  className,
}: {
  article: Article;
  showDate?: boolean;
  withSave?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-xs text-muted", className)}>
      <time dateTime={article.publishedAt}>
        {article.external
          ? formatSmartTime(article.publishedAt)
          : `${showDate ? `${formatDate(article.publishedAt)}, ` : ""}${formatTime(article.publishedAt)}`}
      </time>
      <span aria-hidden>·</span>
      {article.external ? (
        <span className="inline-flex items-center gap-1">
          <ExternalLink className="h-3 w-3" aria-hidden />
          Volltext bei {article.external.source}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" aria-hidden />
          {readingTime(article.body)} Min.
        </span>
      )}
      {withSave && (
        <SaveButton
          slug={article.slug}
          title={article.title}
          href={articleHref(article)}
          source={article.external?.source}
          ressort={article.ressort}
          className="ml-auto"
        />
      )}
    </div>
  );
}
