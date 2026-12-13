"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";

/** Switches the interface language and stays on the same page (the step in the address included). */
export default function LocaleSwitch() {
  return (
    <Suspense fallback={<Select />}>
      <WithQuery />
    </Suspense>
  );
}

function WithQuery() {
  const query = useSearchParams().toString();
  return <Select query={query} />;
}

function Select({ query }: { query?: string }) {
  const t = useTranslations("common.locale");
  const locale = useLocale();
  const path = usePathname();
  const router = useRouter();
  return (
    <label className="locale-switch">
      <span className="sr-only">{t("label")}</span>
      <select
        value={locale}
        aria-label={t("label")}
        onChange={(e) => router.replace(path + (query ? `?${query}` : ""), { locale: e.target.value as Locale, scroll: false })}
      >
        {routing.locales.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
