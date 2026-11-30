import "server-only";
import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import type { Node } from "@markdoc/markdoc";
import keystaticConfig from "../../keystatic.config";
import type { Locale } from "@/i18n/routing";

/**
 * Articles managed in Keystatic (content/articles/<slug>/).
 * Every public page goes through these helpers, and they only ever return
 * articles whose status is "published". Drafts are invisible to visitors,
 * including when someone types a draft's URL directly.
 */
const reader = createReader(process.cwd(), keystaticConfig);

export type ArticleVersion = {
  locale: Locale;
  title: string;
  summary: string;
  author: string;
};

export type PublishedArticle = {
  slug: string;
  date: string; // YYYY-MM-DD
  cover: { src: string; alt: string } | null;
  /** Language versions that actually have text, English first. */
  versions: Partial<Record<Locale, ArticleVersion>>;
  available: Locale[];
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** True when a Markdoc document has any real text or images in it. */
function hasContent(node: Node): boolean {
  if (node.type === "text") return String(node.attributes.content ?? "").trim().length > 0;
  if (node.type === "image") return true;
  return node.children.some(hasContent);
}

const listAll = cache(() => reader.collections.articles.all({ resolveLinkedFiles: true }));

function toPublished(slug: string, entry: Awaited<ReturnType<typeof listAll>>[number]["entry"]): PublishedArticle | null {
  if (entry.status !== "published" || !entry.date || !SLUG_RE.test(slug)) return null;

  const versions: PublishedArticle["versions"] = {};
  if (hasContent(entry.bodyEn.node)) {
    versions.en = { locale: "en", title: entry.title, summary: entry.summary, author: entry.author };
  }
  if (hasContent(entry.bodyKn.node)) {
    versions.kn = {
      locale: "kn",
      title: entry.titleKn.trim() || entry.title,
      summary: entry.summaryKn.trim() || entry.summary,
      author: entry.authorKn.trim() || entry.author,
    };
  }
  const available = (["en", "kn"] as const).filter((l) => versions[l]);
  // A "published" article with no text in either language is treated as not ready.
  if (available.length === 0) return null;

  return {
    slug,
    date: entry.date,
    cover: entry.cover ? { src: entry.cover, alt: entry.coverAlt.trim() } : null,
    versions,
    available,
  };
}

/** Published articles, newest first. */
export const getPublishedArticles = cache(async (): Promise<PublishedArticle[]> => {
  const all = await listAll();
  return all
    .map(({ slug, entry }) => toPublished(slug, entry))
    .filter((a): a is PublishedArticle => a !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
});

/** One published article, or null (missing, draft, or empty). */
export const getPublishedArticle = cache(async (slug: string) => {
  if (!SLUG_RE.test(slug)) return null;
  const entry = await reader.collections.articles.read(slug, { resolveLinkedFiles: true });
  if (!entry) return null;
  const article = toPublished(slug, entry);
  if (!article) return null;
  return { ...article, body: { en: entry.bodyEn.node, kn: entry.bodyKn.node } };
});

/** The version to show for a page language: that language if it exists, otherwise the other one. */
export function pickVersion(article: PublishedArticle, locale: Locale): ArticleVersion {
  return article.versions[locale] ?? article.versions[article.available[0]]!;
}
