import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Keystatic's Cloud/GitHub sign-in moves the dev site from localhost to 127.0.0.1;
  // without this, Next.js 16 dev mode blocks it and the admin shows a blank page.
  allowedDevOrigins: ["127.0.0.1"],
  // Article pages read content/articles at request time when they revalidate, so ship those files.
  outputFileTracingIncludes: {
    "/[locale]/events": ["./content/articles/**/*"],
    "/[locale]/articles/[slug]": ["./content/articles/**/*"],
    "/sitemap.xml": ["./content/articles/**/*"],
  },
  async redirects() {
    return [
      // Easy-to-remember address for the content admin.
      { source: "/admin", destination: "/keystatic", permanent: false },
      { source: "/admin/:path*", destination: "/keystatic/:path*", permanent: false },
      // Donate and Volunteer were merged into Support Us. Keep old shared links working.
      ...["donate", "volunteer"].flatMap((old) => [
        { source: `/${old}`, destination: "/support", permanent: true },
        { source: `/kn/${old}`, destination: "/kn/support", permanent: true },
      ]),
    ];
  },
};

export default withNextIntl(nextConfig);
