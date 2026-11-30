import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Languages, PenLine } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getPublishedArticle, getPublishedArticles, pickVersion } from "@/lib/articles";
import { articleUrl, ogLocale } from "@/lib/seo";
import { Container } from "@/components/sections/primitives";
import { ArticleBody } from "@/components/articles/article-body";

// Only published articles get a page. Any other slug (including a draft's) is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/articles/[slug]">): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const article = await getPublishedArticle(slug);
  if (!article) return {};
  const t = await getTranslations({ locale, namespace: "Meta" });
  const v = pickVersion(article, locale);
  const shownLocale = v.locale;

  // Language versions that really exist get hreflang links. A page shown in the other
  // language (no translation yet) points its canonical at the real version.
  const languages: Record<string, string> = {};
  for (const l of article.available) languages[l] = articleUrl(slug, l);
  languages["x-default"] = articleUrl(slug, article.available.includes("en") ? "en" : article.available[0]);
  const canonical = articleUrl(slug, article.available.includes(locale) ? locale : shownLocale);

  return {
    title: v.title,
    description: v.summary || undefined,
    alternates: { canonical, languages },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: t("siteName"),
      title: v.title,
      description: v.summary || undefined,
      locale: ogLocale[shownLocale],
      publishedTime: article.date,
      authors: [v.author],
      images: article.cover ? [{ url: article.cover.src, alt: article.cover.alt || v.title }] : undefined,
    },
    twitter: {
      card: article.cover ? "summary_large_image" : "summary",
      title: v.title,
      description: v.summary || undefined,
      images: article.cover ? [article.cover.src] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/articles/[slug]">) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);

  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  const t = await getTranslations("Article");
  const v = pickVersion(article, locale);
  const shown = v.locale;
  const translated = shown === locale;
  const other = routing.locales.find((l) => l !== locale)!;
  const intl = locale === "kn" ? "kn-IN" : "en-IN";
  const date = new Intl.DateTimeFormat(intl, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(
    new Date(`${article.date}T00:00:00+05:30`)
  );

  return (
    <article lang={shown} className="pb-6">
      <Container className="max-w-3xl pt-6 sm:pt-10">
        <Link
          href={{ pathname: "/events", hash: "articles" }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full pr-3 text-[0.95rem] font-semibold text-walnut hover:text-amber-deep"
          lang={locale}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("back")}
        </Link>

        {!translated && (
          <p lang={locale} className="mt-3 flex gap-2.5 rounded-2xl border border-line bg-sage-tint/70 p-4 text-[0.98rem] text-ink">
            <Languages aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sage-deep" />
            {t(shown === "en" ? "onlyEnglish" : "onlyKannada")}
          </p>
        )}

        <h1 className="mt-4 text-[clamp(1.75rem,6.4vw,3rem)] leading-tight">{v.title}</h1>

        <p lang={locale} className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.95rem] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <PenLine aria-hidden="true" className="size-4 shrink-0" />
            {t("by", { author: v.author })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            <time dateTime={article.date}>{date}</time>
          </span>
          {translated && article.available.includes(other) && (
            <Link
              href={`/articles/${slug}`}
              locale={other}
              hrefLang={other}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-amber-deep underline decoration-2 underline-offset-4"
            >
              <Languages aria-hidden="true" className="size-4 shrink-0" />
              {t(other === "kn" ? "readInKannada" : "readInEnglish")}
            </Link>
          )}
        </p>

        {v.summary && <p className="mt-5 text-[1.15rem] leading-relaxed font-semibold text-walnut sm:text-[1.3rem]">{v.summary}</p>}
      </Container>

      {article.cover && (
        <Container className="mt-7 max-w-4xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-sage-tint sm:rounded-[var(--radius-panel)]">
            <Image
              src={article.cover.src}
              alt={article.cover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 56rem, 100vw"
              className="object-cover"
            />
          </div>
        </Container>
      )}

      <Container className="mt-8 max-w-3xl">
        <ArticleBody node={article.body[shown]} lang={shown} />

        <div lang={locale} className="mt-12 border-t border-line pt-6">
          <Link
            href={{ pathname: "/events", hash: "articles" }}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-walnut px-6 font-bold text-cream hover:bg-walnut-dark"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t("back")}
          </Link>
        </div>
      </Container>
    </article>
  );
}
