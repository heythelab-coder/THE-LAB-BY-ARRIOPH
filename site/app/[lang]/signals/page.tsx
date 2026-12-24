import type { Metadata } from "next";
import ClosingCta from "@/components/ClosingCta";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import RevealText from "@/components/RevealText";
import ScrollText from "@/components/ScrollText";
import Banner from "@/components/signals/Banner";
import Garden from "@/components/signals/Garden";
import CloudHero from "@/components/signals/CloudHero";
import Plunge from "@/components/signals/Plunge";
import type { Change } from "@/components/signals/RulePreview";
import Rulebook from "@/components/signals/Rulebook";
import Street from "@/components/signals/Street";
import Trail from "@/components/signals/Trail";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { signalsEn as copy } from "@/content/signals";
import { SERVICES, serviceCopy } from "@/content/services";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMeta({ title: copy.metaTitle, description: copy.metaDescription, path: `/${resolveLocale(lang)}/signals` });
}

function Heading({ title, body }: { title: string; body: string }) {
  return (
    <div className="mb-10 max-w-[720px] md:mb-14">
      <RevealText as="h2" text={title} className="t-display" stagger={40} />
      <Reveal delay={150}>
        <p className="t-lead mt-5 max-w-[56ch] text-paper/70">{body}</p>
      </Reveal>
    </div>
  );
}

export default async function SignalsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const problems = dict.needs.items.map(({ id, q }) => ({ id, q }));

  // Les vrais textes du site, dans l'ordre de copy.rules.rows, avec un exemple a la place des variables.
  const say = (id: string, vars: Record<string, string> = {}): Change => ({
    kind: "message",
    before: copy.rules.nothing,
    after: dict.concierge.notes[id].text.replace(/\{(\w+)\}/g, (_, k) => vars[k]),
  });
  const [first, second] = SERVICES.map((s) => serviceCopy(s, locale).title);
  const changes: Change[] = [
    { kind: "button", before: dict.cta.button, after: dict.cta.lighter },
    { kind: "title", before: dict.cta.title, after: dict.cta.focus.acquisition },
    say("skim"),
    say("back", { section: dict.nav.work }),
    say("select", { text: "the sale was decided" }),
    say("away", { time: "40 s", section: dict.nav.work }),
    say("services", { first, second }),
    say("article", { time: "1 min 20" }),
    { kind: "message", before: copy.rules.nothing, after: `${dict.concierge.visit.title} ${dict.concierge.visit.insight.work}` },
  ];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: dict.nav.signals, path: `/${locale}/signals` }])} />
      <CloudHero copy={copy.hero} />
      <div className="container-lab space-y-28 pb-24 pt-10 md:space-y-44 md:pb-36">
        <Plunge copy={copy.plunge} />
        <Garden copy={copy.garden} problems={problems} endings={dict.cta.focus} />
        <Banner copy={copy.banner} />
        <Trail copy={copy.trail} problems={Object.fromEntries(problems.map((p) => [p.id, p.q]))} />
        <section className="mx-auto max-w-[1000px]">
          <ScrollText text={copy.limits} className="t-quote" />
        </section>
        <section>
          <Heading title={copy.street.title} body={copy.street.body} />
          <Street copy={copy.street} lang={locale} />
        </section>
        <section id="rules">
          <Heading title={copy.rules.title} body={copy.rules.body} />
          <Rulebook copy={copy.rules} changes={changes} />
        </section>
      </div>
      <ClosingCta plain dict={dict} locale={locale} />
    </>
  );
}
