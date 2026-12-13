import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { MESSAGES } from "./messages";
import { isLocale, routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  // the [locale] segment above the root layout, unless a caller asked for a language of its own
  const asked = locale ?? (await rootLocale());
  const lang = isLocale(asked) ? asked : routing.defaultLocale;
  return { locale: lang, messages: MESSAGES[lang] };
});
