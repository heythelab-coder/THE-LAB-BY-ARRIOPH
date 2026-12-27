import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import ArticleCard from "@/components/ArticleCard";
import ClosingCta from "@/components/ClosingCta";
import JsonLd from "@/components/JsonLd";
import TillStory from "@/components/till/TillStory";
import LivingImage from "@/components/LivingImage";
import { ARTICLES, getArticle, readingTime, type Block } from "@/content/articles";
import { getDictionary, locales, resolveLocale, type Locale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { SERVICES, serviceCopy, servicePath } from "@/content/services";
import { articleLd, breadcrumbLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((lang) => ARTICLES.map(({ slug }) => ({ lang, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return pageMeta({
    title: article.metaTitle,
    description: article.description,
    path: `/${resolveLocale(lang)}/insights/${slug}`,
    image: article.image,
    published: article.date,
  });
}

/** Transforme les liens [texte](adresse) d'un paragraphe. */
function rich(text: string, locale: Locale): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const style = "underline decoration-paper/30 underline-offset-4 transition-colors hover:decoration-paper";
    return link[2].startsWith("/") ? (
      <Link key={i} href={`/${locale}${link[2]}`} className={style}>
        {link[1]}
      </Link>
    ) : (
      <a key={i} href={link[2]} target="_blank" rel="noopener" className={style}>
        {link[1]}
      </a>
    );
  });
}

function BlockView({ block, locale }: { block: Block; locale: Locale }) {
  if ("h2" in block) return <h2 className="t-h2 !mt-14 font-medium">{block.h2}</h2>;
  if ("p" in block) return <p>{rich(block.p, locale)}</p>;
  if ("list" in block) {
    return (
      <ul className="border-t border-line">
        {block.list.map((item) => (
          <li key={item} className="border-b border-line py-4">
            {rich(item, locale)}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={block.table.head.join(", ")}>
      <table className="nums w-full min-w-[560px] text-left text-[16px]">
        <thead>
          <tr className="border-b border-paper/30">
            {block.table.head.map((cell) => (
              <th key={cell} scope="col" className="py-3 pr-5 font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map((row) => (
            <tr key={row.join()} className="border-b border-line">
              {row.map((cell) => (
                <td key={cell} className="py-3 pr-5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  const locale = resolveLocale(lang);
  const article = getArticle(slug);
  if (!article) notFound();

  const copy = getPages(locale).insights;
  const path = `/${locale}/insights/${slug}`;
  const service = SERVICES.find(({ id }) => id === article.service)!;
  const index = ARTICLES.indexOf(article);
  const more = [1, 2].map((step) => ARTICLES[(index + step) % ARTICLES.length]);

  return (
    <>
      <JsonLd data={articleLd(article, path)} />
      <JsonLd
        data={breadcrumbLd([
          { name: copy.title, path: `/${locale}/insights` },
          { name: article.title, path },
        ])}
      />

      <article>
        <header data-visit="article" data-visit-label={article.title} className="container-lab pb-10 pt-[136px] md:pt-[176px]">
          <Link href={`/${locale}/insights`} className="eyebrow hover:text-paper">
            ← {copy.back}
          </Link>
          <h1 className={article.story ? "t-h1 mt-8 max-w-[14ch]" : "t-display mt-8 max-w-[22ch]"}>{article.title}</h1>
          <p className="t-meta nums mt-6 text-paper/60">
            4Lab ·{" "}
            <time dateTime={article.date}>
              {new Date(article.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>{" "}
            · {readingTime(article)} {copy.minutes}
          </p>
        </header>

        {article.story ? (
          <TillStory />
        ) : (
          <div className="container-lab">
            <div className="frame">
              <div className="frame-media aspect-[16/10] bg-paper/5 md:aspect-[2/1]">
                <LivingImage src={article.image} alt={article.imageAlt} fill priority sizes="100vw" className="object-cover" />
              </div>
            </div>
          </div>
        )}

        <div className="container-lab py-16">
          <div className="mx-auto max-w-[680px] space-y-6 text-[18px] leading-[1.65] tracking-[-0.011em] text-paper/80">
            {article.blocks.map((block, i) => (
              <BlockView key={i} block={block} locale={locale} />
            ))}

            {article.sources.length > 0 && (
              <div className="!mt-14 border-t border-line pt-5">
                <p className="eyebrow">{copy.sources}</p>
                <ul className="t-meta mt-3 space-y-2">
                  {article.sources.map((source) => (
                    <li key={source.href}>
                      <a href={source.href} target="_blank" rel="noopener" className="underline underline-offset-4">
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link href={servicePath(locale, service.id)} className="group !mt-14 block border-y border-line py-6">
              <span className="eyebrow">{copy.related}</span>
              <span className="t-h3 mt-2 block text-paper">
                <span className="link-sweep">{serviceCopy(service, locale).title}</span> <span aria-hidden>→</span>
              </span>
            </Link>
          </div>
        </div>
      </article>

      <section className="container-lab pb-16">
        <h2 className="t-h2 mb-8 border-t border-line pt-8">{getPages(locale).services.readingTitle}</h2>
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {more.map((item) => (
            <li key={item.slug}>
              <ArticleCard article={item} locale={locale} minutes={copy.minutes} />
            </li>
          ))}
        </ul>
      </section>

      <ClosingCta dict={getDictionary(locale)} locale={locale} />
    </>
  );
}
