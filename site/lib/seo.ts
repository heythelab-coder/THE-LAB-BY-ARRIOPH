import type { Metadata } from "next";
import { CONTACT, SITE_URL } from "@/content/site";

const ORG = { "@id": `${SITE_URL}/#organization` };

/** Titre, description, adresse canonique et apercu de partage d'une page, toujours accordes. */
export function pageMeta({
  title,
  description,
  path,
  image = "/og.jpg",
  published,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** Date ISO : fait de la page un article. */
  published?: string;
}): Metadata {
  const shared = { title, description, images: [image] };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...shared,
      url: path,
      siteName: "4Lab",
      locale: "en_US",
      ...(published ? { type: "article", publishedTime: published } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", ...shared },
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      ...ORG,
      name: "4Lab",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      slogan: "The living internet agency",
      description: "Digital agency based in Casablanca and Paris.",
      email: CONTACT.email,
      telephone: CONTACT.phones[0].href,
      address: [
        { "@type": "PostalAddress", addressLocality: "Casablanca", addressCountry: "MA" },
        { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
      ],
      founder: CONTACT.phones.map((phone) => ({ "@type": "Person", name: phone.name })),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "4Lab",
      url: SITE_URL,
      inLanguage: "en",
      publisher: ORG,
    },
  ],
};

/** Fil d'Ariane : du plus general a la page courante. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: SITE_URL + step.path,
    })),
  };
}

export function serviceLd(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: SITE_URL + path,
    areaServed: { "@type": "Country", name: "Morocco" },
    provider: ORG,
  };
}

export function articleLd(article: { title: string; description: string; image: string; date: string }, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    image: SITE_URL + article.image,
    datePublished: article.date,
    mainEntityOfPage: SITE_URL + path,
    author: { "@type": "Organization", name: "4Lab", url: SITE_URL },
    publisher: ORG,
  };
}
