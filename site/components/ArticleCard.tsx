import Link from "next/link";
import LivingImage from "./LivingImage";
import { readingTime, type Article } from "@/content/articles";
import type { Locale } from "@/content/dictionary";

export default function ArticleCard({
  article,
  locale,
  minutes,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  heading: Heading = "h3",
}: {
  article: Article;
  locale: Locale;
  minutes: string;
  sizes?: string;
  priority?: boolean;
  /** h2 quand la carte suit directement le titre de la page. */
  heading?: "h2" | "h3";
}) {
  return (
    <Link href={`/${locale}/insights/${article.slug}`} className="group block">
      <div className="frame">
        <div className="frame-media aspect-[16/10] bg-paper/5">
          <LivingImage src={article.image} alt="" fill priority={priority} sizes={sizes} className="object-cover" />
        </div>
      </div>
      <Heading className="t-h3 mt-5 max-w-[30ch]">{article.title}</Heading>
      <p className="t-prose mt-2 max-w-[54ch] text-paper/65">{article.description}</p>
      <p className="t-meta nums mt-3 text-paper/60">
        {readingTime(article)} {minutes}
      </p>
    </Link>
  );
}
