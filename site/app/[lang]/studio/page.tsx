import type { Metadata } from "next";
import Planet from "@/components/planet/Planet";
import Cans from "@/components/planet/Cans";
import Founders from "@/components/Founders";
import Intelligence from "@/components/Intelligence";
import Faq from "@/components/Faq";
import ClosingCta from "@/components/ClosingCta";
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
  const locale = resolveLocale(lang);
  const copy = getPages(locale).studio;

  return pageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/${locale}/studio`,
  });
}

/**
 * Page Approche (l'adresse reste `/studio`) : le tour de la planete (ce qu'on
 * croit, puis la methode), ce qu'on remet en cause, les fondateurs, l'IA.
 */
export default async function StudioPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const copy = getPages(locale).studio;

  return (
    <>
      <Planet
        title={copy.title}
        intro={copy.intro}
        stops={[
          ...copy.principles.map((item, i) => ({ group: i ? undefined : copy.principlesTitle, title: item.label, body: item.body })),
          ...dict.process.steps.map((step, i) => ({
            group: i ? undefined : dict.process.title,
            title: step.title,
            body: step.body,
            exampleLabel: dict.process.exampleLabel,
            example: step.example,
          })),
        ]}
      />

      <section className="container-lab grid items-center gap-12 py-20 md:grid-cols-12 md:gap-8 md:py-28">
        <div className="md:col-span-7">
          <Cans label={copy.challengeLabel} items={copy.challenges} />
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <h2 className="t-h2">{copy.partnerLabel}</h2>
          <p className="t-prose mt-4 max-w-[46ch] text-paper/70">{copy.partnerBody}</p>
        </div>
      </section>

      <Founders copy={copy.founders} />
      <Intelligence dict={dict} />
      <Faq dict={dict} />
      <ClosingCta dict={dict} locale={locale} />
    </>
  );
}
