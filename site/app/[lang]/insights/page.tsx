import type { Metadata } from "next";
import ArticleCard from "@/components/ArticleCard";
import ClosingCta from "@/components/ClosingCta";
import Reveal from "@/components/Reveal";
import RevealText from "@/components/RevealText";
import { ARTICLES } from "@/content/articles";
import { getDictionary, resolveLocale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = resolveLocale((await params).lang);
  const copy = getPages(locale).insights;
  return pageMeta({ title: copy.metaTitle, description: copy.metaDescription, path: `/${locale}/insights` });
}

export default async function InsightsPage({ params }: Props) {
  const locale = resolveLocale((await params).lang);
  const copy = getPages(locale).insights;

  return (
    <>
      <header className="container-lab grid items-end gap-6 pb-14 pt-[136px] md:grid-cols-12 md:pt-[176px]">
        <RevealText as="h1" text={copy.title} className="t-h1 md:col-span-7" />
        <Reveal delay={150} className="md:col-span-5">
          <p className="t-lead text-paper/70">{copy.intro}</p>
        </Reveal>
      </header>

      {/* Le premier article occupe toute la largeur, les suivants vont par deux. */}
      <section className="container-lab pb-16">
        <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2">
          {ARTICLES.map((article, i) => (
            <li key={article.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <ArticleCard
                article={article}
                locale={locale}
                minutes={copy.minutes}
                priority={i === 0}
                heading="h2"
                sizes={i === 0 ? "100vw" : undefined}
              />
            </li>
          ))}
        </ul>
      </section>

      <ClosingCta plain dict={getDictionary(locale)} locale={locale} />
    </>
  );
}
