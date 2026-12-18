import type { Metadata } from "next";
import { FlockHeader } from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import RevealText from "@/components/RevealText";
import Founders from "@/components/Founders";
import Intelligence from "@/components/Intelligence";
import StepList from "@/components/StepList";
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
 * Page Approche (l'adresse reste `/studio`) : ce qu'on croit, la methode avec
 * un exemple suivi, notre rapport a l'IA, puis les questions.
 */
export default async function StudioPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const copy = getPages(locale).studio;

  return (
    <>
      <FlockHeader title={copy.title} intro={copy.intro} />

      <section className="section container-lab">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal className="border-t border-line pt-4">
              <p className="eyebrow">{copy.principlesEyebrow}</p>
            </Reveal>
            <RevealText
              as="h2"
              text={copy.principlesTitle}
              className="t-display mt-6"
              stagger={40}
            />

            <Reveal delay={150} className="mt-10">
              <p className="t-meta text-paper/55">{copy.challengeLabel}</p>
              <ul className="mt-4 flex max-w-[480px] flex-wrap gap-2">
                {copy.challenges.map((item) => (
                  <li key={item} className="t-meta rounded-full border border-line px-3.5 py-1.5 text-paper/80">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* Le partenariat est annonce ici plutot qu'en tete de page : c'est
                une precision sur la maniere de travailler, pas l'identite du
                studio. */}
            <Reveal delay={200} className="mt-10 border-t border-line pt-4">
              <p className="eyebrow">{copy.partnerLabel}</p>
              <p className="t-prose mt-4 max-w-[46ch] text-paper/60">{copy.partnerBody}</p>
            </Reveal>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <ul className="border-t border-line">
              {copy.principles.map((principle, index) => (
                <Reveal as="li" key={principle.label} delay={index * 70}>
                  <div className="border-b border-line py-6">
                    <p className="t-h3">{principle.label}</p>
                    <p className="t-prose mt-2 max-w-[52ch] text-paper/55">{principle.body}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Founders copy={copy.founders} />
      <StepList dict={dict} />
      <Intelligence dict={dict} />
      <Faq dict={dict} />
      <ClosingCta plain dict={dict} locale={locale} />
    </>
  );
}
