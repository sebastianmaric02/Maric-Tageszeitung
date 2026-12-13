import { Clock } from "lucide-react";
import type { Article } from "@/lib/types";
import { formatDate, formatTime, readingTime, cn } from "@/lib/format";

export function ArticleMeta({ article, showDate = false, className }: { article: Article; showDate?: boolean; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-xs text-muted", className)}>
      <time dateTime={article.publishedAt}>
        {showDate ? `${formatDate(article.publishedAt)}, ` : ""}
        {formatTime(article.publishedAt)}
      </time>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" aria-hidden />
        {readingTime(article.body)} Min.
      </span>
    </p>
  );
}
