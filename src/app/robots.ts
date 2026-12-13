import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

// the workshop is private to each visitor, in every language
const PREFIXES = ["", ...routing.locales.filter((l) => l !== routing.defaultLocale).map((l) => `/${l}`)];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dev/", ...PREFIXES.map((p) => `${p}/builds`)] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
