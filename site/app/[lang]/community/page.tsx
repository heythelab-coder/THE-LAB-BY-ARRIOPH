import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Night from "@/components/community/Night";
import { communityEn as copy } from "@/content/community";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMeta({ title: copy.metaTitle, description: copy.metaDescription, path: `/${resolveLocale(lang)}/community` });
}

export default async function CommunityPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: getDictionary(locale).nav.community, path: `/${locale}/community` }])} />
      <Night />
    </>
  );
}
