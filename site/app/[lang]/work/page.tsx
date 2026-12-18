import type { Metadata } from "next";
import { SeaHeader } from "@/components/PageHeader";
import WorkIndex from "@/components/WorkIndex";
import ClosingCta from "@/components/ClosingCta";
import { PROJECTS } from "@/content/projects";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const copy = getPages(resolveLocale(lang)).work;

  return pageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/${resolveLocale(lang)}/work`,
  });
}

export default async function WorkPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const copy = getPages(locale).work;

  return (
    <>
      <SeaHeader title={copy.title} intro={copy.intro} />

      <section className="container-lab pb-16">
        <WorkIndex locale={locale} allLabel={dict.work.allFilter} viewLabel={dict.work.view} />
      </section>

      <ClosingCta plain dict={dict} locale={locale} />
    </>
  );
}
