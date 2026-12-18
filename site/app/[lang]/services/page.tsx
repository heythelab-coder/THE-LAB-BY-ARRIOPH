import type { Metadata } from "next";
import { SkyHeader } from "@/components/PageHeader";
import ServiceList from "@/components/ServiceList";
import Reveal from "@/components/Reveal";
import RevealText from "@/components/RevealText";
import ClosingCta from "@/components/ClosingCta";
import Partnerships from "@/components/Partnerships";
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
  const copy = getPages(locale).services;

  return pageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/${locale}/services`,
  });
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const copy = getPages(locale).services;

  return (
    <>
      <SkyHeader title={copy.title} intro={copy.intro} />

      <section className="container-lab pb-16">
        <ServiceList locale={locale} deliverablesLabel={copy.deliverablesLabel} />
      </section>

      <Partnerships detailed dict={dict} locale={locale} />

      {/* Des engagements valables pour les deux partenariats. */}
      <section className="section container-lab">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal className="border-t border-line pt-4">
              <p className="eyebrow">{copy.engageEyebrow}</p>
            </Reveal>
            <RevealText as="h2" text={copy.engageTitle} className="t-display mt-6" stagger={40} />
            <Reveal delay={150}>
              <p className="t-prose mt-6 max-w-[46ch] text-paper/65">{copy.engageIntro}</p>
            </Reveal>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <ul className="border-t border-line">
              {copy.engagePoints.map((item, index) => (
                <Reveal as="li" key={item} delay={index * 70}>
                  <div className="flex items-baseline gap-4 border-b border-line py-5">
                    <span aria-hidden className="mt-[2px] h-px w-3 shrink-0 bg-paper/30" />
                    <span className="t-body text-paper/60">{item}</span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ClosingCta plain dict={dict} locale={locale} />
    </>
  );
}
