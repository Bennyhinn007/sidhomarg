import type { MetadataRoute } from "next";
import { routes } from "@/data/nav";
import { routing } from "@/i18n/routing";
import { getPublishedArticles } from "@/lib/articles";
import { absoluteUrl, articleUrl, languageAlternates } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = routes.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(href, locale),
      changeFrequency: "monthly" as const,
      priority: href === "/" ? 1 : 0.7,
      alternates: { languages: languageAlternates(href) },
    }))
  );

  // Published articles only, and only in the languages they are actually written in.
  const articles = (await getPublishedArticles()).flatMap((a) => {
    const languages = Object.fromEntries(a.available.map((l) => [l, articleUrl(a.slug, l)]));
    return a.available.map((locale) => ({
      url: articleUrl(a.slug, locale),
      lastModified: a.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      alternates: { languages },
    }));
  });

  return [...pages, ...articles];
}
