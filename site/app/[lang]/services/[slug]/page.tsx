import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import ClosingCta from "@/components/ClosingCta";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import { getArticle } from "@/content/articles";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { SERVICES, serviceCopy } from "@/content/services";
import { breadcrumbLd, pageMeta, serviceLd } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((lang) => SERVICES.map(({ slug }) => ({ lang, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) return {};
  return pageMeta({
    title: service.page.metaTitle,
    description: service.page.metaDescription,
    path: `/${resolveLocale(lang)}/services/${slug}`,
  });
}

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  const locale = resolveLocale(lang);
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) notFound();

  const pages = getPages(locale);
  const copy = serviceCopy(service, locale);
  const { page } = service;
  const path = `/${locale}/services/${slug}`;

  return (
    <>
      <JsonLd data={serviceLd(copy.title, page.metaDescription, path)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Capabilities", path: `/${locale}/services` },
          { name: copy.title, path },
        ])}
      />

      <header data-visit="service" data-visit-label={copy.title} className="container-lab pb-14 pt-[136px] md:pt-[176px]">
        <Link href={`/${locale}/services`} className="eyebrow hover:text-paper">
          ← {pages.services.backToServices}
        </Link>
        <p className="t-body mt-8 font-medium text-accent">{copy.title}</p>
        <h1 className="t-h1 mt-4 max-w-[16ch]">{page.headline}</h1>
        <p className="t-lead mt-8 max-w-[60ch] text-paper/70">{copy.summary}</p>
      </header>

      <section className="container-lab grid gap-12 pb-16 md:grid-cols-12">
        <div className="md:col-span-7">
          {page.sections.map((section) => (
            <Reveal key={section.title} className="border-t border-line py-8">
              <h2 className="t-h3 font-medium">{section.title}</h2>
              <p className="t-prose mt-3 max-w-[62ch] text-[17px] text-paper/70">{section.body}</p>
            </Reveal>
          ))}
        </div>

        <aside className="md:col-span-4 md:col-start-9">
          <div className="rounded-[20px] border border-line bg-surface p-6 md:sticky md:top-[100px]">
            <h2 className="t-body font-medium">{pages.services.deliverablesLabel}</h2>
            <ul className="mt-4 space-y-2.5">
              {copy.deliverables.map((item) => (
                <li key={item} className="t-body text-paper/75">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <section className="container-lab pb-16">
        <h2 className="t-display">{pages.services.questionsTitle}</h2>
        <dl className="mt-10 grid gap-x-12 gap-y-10 border-t border-line pt-8 md:grid-cols-2">
          {page.questions.map((item) => (
            <div key={item.q}>
              <dt className="t-h3">{item.q}</dt>
              <dd className="t-prose mt-3 max-w-[58ch] text-paper/70">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-lab pb-16">
        <h2 className="t-h2 mb-8 border-t border-line pt-8">{pages.services.readingTitle}</h2>
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {page.reading.map((item) => (
            <li key={item}>
              <ArticleCard article={getArticle(item)!} locale={locale} minutes={pages.insights.minutes} />
            </li>
          ))}
        </ul>
      </section>

      <ClosingCta plain dict={getDictionary(locale)} locale={locale} />
    </>
  );
}
