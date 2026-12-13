import type { Article } from "@/lib/types";
import { ArticleCard } from "@/components/article/ArticleCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

type Layout = "feature-left" | "columns" | "feature-right";

interface Props {
  id: string;
  title: string;
  href: string;
  articles: Article[];
  layout?: Layout;
}

/** Rubrik auf der Startseite mit wechselnden Layouts für eine lebendige Seitenarchitektur */
export function RessortSection({ id, title, href, articles, layout = "feature-left" }: Props) {
  if (articles.length === 0) return null;
  const headingId = `${id}-title`;

  if (layout === "columns") {
    return (
      <section aria-labelledby={headingId} className="mt-14">
        <SectionHeader id={headingId} title={title} href={href} />
        <div className={articles.length >= 4 ? "grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"}>
          {articles.slice(0, 4).map((a) => (
            <ArticleCard key={a.slug} article={a} variant="standard" />
          ))}
        </div>
      </section>
    );
  }

  const [main, ...rest] = articles;
  const side = rest.slice(0, 3);
  const reverse = layout === "feature-right";

  return (
    <section aria-labelledby={headingId} className="mt-14">
      <SectionHeader id={headingId} title={title} href={href} />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className={reverse ? "lg:order-2 lg:col-span-7" : "lg:col-span-7"}>
          <ArticleCard article={main} variant="feature" withRessort={false} />
        </div>
        <div className={reverse ? "lg:order-1 lg:col-span-5 lg:border-r lg:border-rule lg:pr-8" : "lg:col-span-5 lg:border-l lg:border-rule lg:pl-8"}>
          <div className="divide-y divide-rule [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
            {side.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="horizontal" withRessort={false} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
