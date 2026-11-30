import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

// The article list lives on the Events & Articles page; send /articles there.
export default async function ArticlesIndex({ params }: PageProps<"/[locale]/articles">) {
  const { locale } = await params;
  redirect({ href: "/events#articles", locale: locale as Locale });
}
