import { defineRouting } from "next-intl/routing";

/**
 * The languages the interface speaks. English is the default and keeps its addresses without a prefix
 * (/build/billy-80x202); every other language lives under its own (/de/build/billy-80x202).
 *
 * To add a language: add its code here and to LOCALE_NAMES, copy src/messages/en to src/messages/<code>,
 * translate the files, and register them in src/i18n/messages.ts.
 */
export const routing = defineRouting({
  locales: ["en", "de"],
  defaultLocale: "en",
  localePrefix: "as-needed",
});

/**
 * Pages that exist in English only, because their wording is the operators' own (the privacy page). The proxy
 * sends /de/privacy to /privacy, and their strings are English in every language.
 */
export const ENGLISH_ONLY = ["/privacy"] as const;

/** Message areas behind those pages: no other language has a file for them. */
export const ENGLISH_ONLY_MESSAGES = ["privacy"] as const;

export type Locale = (typeof routing.locales)[number];

/** Each language in its own words, for the language switcher. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (routing.locales as readonly string[]).includes(v);
}
