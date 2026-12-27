import type { Metadata } from "next";
import Commitments from "@/components/tower/Commitments";
import Tower from "@/components/tower/Tower";
import ClosingCta from "@/components/ClosingCta";
import Partnerships from "@/components/Partnerships";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { SERVICES, serviceCopy, servicePath } from "@/content/services";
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
      <Tower
        title={copy.title}
        intro={copy.intro}
        deliverablesLabel={copy.deliverablesLabel}
        floors={SERVICES.map((service) => ({ id: service.id, href: servicePath(locale, service.id), ...serviceCopy(service, locale) }))}
      />

      <Partnerships detailed dict={dict} locale={locale} />

      {/* Des engagements valables pour les deux partenariats. */}
      <Commitments title={copy.engageTitle} intro={copy.engageIntro} points={copy.engagePoints} />

      <ClosingCta dict={dict} locale={locale} />
    </>
  );
}
