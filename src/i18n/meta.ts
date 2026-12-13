import type { Metadata } from "next";
import { getPathname } from "./navigation";
import { routing, type Locale } from "./routing";

/** A page's address in a language: /build/x in English, /de/build/x in German. */
export function localePath(locale: Locale, path: string) {
  return getPathname({ href: path, locale });
}

/** Canonical address plus one hreflang link per language, so search engines show each visitor their own. */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = Object.fromEntries(routing.locales.map((l) => [l, localePath(l, path)]));
  languages["x-default"] = localePath(routing.defaultLocale, path);
  return { canonical: localePath(locale, path), languages };
}
