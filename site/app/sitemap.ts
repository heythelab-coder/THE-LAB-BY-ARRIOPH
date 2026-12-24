import type { MetadataRoute } from "next";
import { ARTICLES } from "@/content/articles";
import { locales } from "@/content/dictionary";
import { PROJECTS } from "@/content/projects";
import { SERVICES } from "@/content/services";
import { SITE_URL } from "@/content/site";

/** Pas de date sur les pages fixes : une date qui change a chaque publication n'apprend rien a Google. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; lastModified?: string }[] = [
    ...["", "/work", "/services", "/studio", "/signals", "/community", "/insights", "/contact"].map((path) => ({ path })),
    ...SERVICES.map(({ slug }) => ({ path: `/services/${slug}` })),
    ...PROJECTS.map(({ slug }) => ({ path: `/work/${slug}` })),
    ...ARTICLES.map(({ slug, date }) => ({ path: `/insights/${slug}`, lastModified: date })),
  ];

  return locales.flatMap((locale) =>
    paths.map(({ path, lastModified }) => ({ url: `${SITE_URL}/${locale}${path}`, lastModified })),
  );
}
