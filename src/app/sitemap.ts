import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { routing } from "@/i18n/routing";

/** A page's full address in a language: English has no prefix, every other language its own (/de/...). */
const url = (locale: string, path: string) => SITE_URL + (locale === routing.defaultLocale ? "" : `/${locale}`) + (path === "/" ? "" : path);

/** One entry per page (the English address), naming every language's version of it. */
function entry(path: string, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], priority: number): MetadataRoute.Sitemap[number] {
  return {
    url: url(routing.defaultLocale, path),
    changeFrequency,
    priority,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, url(l, path)])) },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry("/", "weekly", 1),
    entry("/browse", "weekly", 0.8),
    { url: url(routing.defaultLocale, "/privacy"), changeFrequency: "yearly", priority: 0.2 },
    ...PRODUCTS.map((p) => entry(`/build/${p.slug}`, "monthly", p.featured ? 0.9 : p.checked ? 0.7 : 0.5)),
  ];
}
