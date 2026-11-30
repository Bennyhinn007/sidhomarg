import { collection, config, fields } from "@keystatic/core";

/**
 * Keystatic CMS: the admin area at /keystatic (and /admin).
 *
 * Storage:
 * - Local (default): edits are written straight into this repo's files. Used in development.
 * - Keystatic Cloud: set NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT (e.g. "sidhomarg/website") in Vercel
 *   and in .env.local. The founder signs in with Keystatic Cloud, each save becomes a commit on
 *   GitHub, and Vercel redeploys the site (about 1-2 minutes).
 */
const cloudProject = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT;

export default config({
  storage: cloudProject ? { kind: "cloud" } : { kind: "local" },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),

  ui: {
    brand: { name: "Sidhomarg Foundation" },
    navigation: { Content: ["articles"] },
  },

  collections: {
    articles: collection({
      label: "Articles",
      slugField: "title",
      // Each article is a folder: index.yaml (details) + bodyEn.mdoc / bodyKn.mdoc (the text).
      path: "content/articles/*/",
      format: { data: "yaml" },
      entryLayout: "form",
      columns: ["title", "status", "date"],
      previewUrl: "/articles/{slug}",
      schema: {
        title: fields.slug({
          name: {
            label: "Title (English)",
            description: "Also used for the web address, e.g. /articles/my-first-article.",
            validation: { length: { min: 3, max: 140 } },
          },
          slug: {
            label: "Web address",
            description: "Only lowercase English letters, numbers and dashes. Do not change it after publishing.",
          },
        }),
        titleKn: fields.text({
          label: "Title (Kannada)",
          description: "Leave empty if there is no Kannada version.",
          validation: { length: { max: 200 } },
        }),

        status: fields.select({
          label: "Status",
          description: "Only Published articles appear on the website. Drafts stay private.",
          options: [
            { label: "Draft (not visible on the website)", value: "draft" },
            { label: "Published (visible to everyone)", value: "published" },
          ],
          defaultValue: "draft",
        }),
        date: fields.date({
          label: "Publish date",
          description: "Shown on the article. Newest articles are listed first.",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),

        author: fields.text({
          label: "Author (English)",
          defaultValue: "Sidrameshwar S. Wale",
          validation: { length: { min: 1, max: 120 } },
        }),
        authorKn: fields.text({
          label: "Author (Kannada)",
          defaultValue: "ಸಿದ್ಧರಾಮೇಶ್ವರ ಎಸ್. ವಾಲೆ",
          validation: { length: { max: 160 } },
        }),

        cover: fields.image({
          label: "Cover photo",
          description: "Optional. A wide photo works best (for example 1600 × 900). Keep files under 5 MB.",
          directory: "public/images/articles",
          publicPath: "/images/articles/",
        }),
        coverAlt: fields.text({
          label: "Cover photo description",
          description: "One short sentence describing the photo, for visitors using screen readers.",
          validation: { length: { max: 200 } },
        }),

        summary: fields.text({
          label: "Short summary (English)",
          description: "One or two sentences shown on the article list and in search results.",
          multiline: true,
          validation: { length: { max: 320 } },
        }),
        summaryKn: fields.text({
          label: "Short summary (Kannada)",
          multiline: true,
          validation: { length: { max: 480 } },
        }),

        bodyEn: fields.markdoc({
          label: "Article (English)",
          description: "Leave empty if the article is only in Kannada.",
          options: { image: { directory: "public/images/articles", publicPath: "/images/articles/" } },
        }),
        bodyKn: fields.markdoc({
          label: "Article (Kannada)",
          description: "Leave empty if the article is only in English.",
          options: { image: { directory: "public/images/articles", publicPath: "/images/articles/" } },
        }),
      },
    }),
  },
});
