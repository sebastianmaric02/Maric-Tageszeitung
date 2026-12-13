import Link from "next/link";
import type { Article } from "@/lib/types";
import { articleHref } from "@/lib/articles";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { article: Article };

/** Verlinkt auf die eigene Artikelseite oder – bei Fremdmeldungen – auf das Original (neuer Tab) */
export function ArticleLink({ article, children, ...rest }: Props) {
  if (article.external) {
    return (
      <a href={article.external.url} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={articleHref(article)} {...rest}>
      {children}
    </Link>
  );
}
