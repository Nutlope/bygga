import { useMemo } from "react";
import { useLocale } from "next-intl";
import type { ProductSpec } from "@/lib/types";
import { localCategory, localVariant, localizeSpec, productTitle } from "./products";

/** The visitor's language's product names. */
export function useProducts() {
  const locale = useLocale();
  // the same functions while the language stays, so effects that use them don't run again
  return useMemo(
    () => ({
      spec: <S extends ProductSpec>(s: S) => localizeSpec(locale, s),
      variant: (slug: string | undefined, variant: string) => localVariant(locale, slug, variant),
      category: (category: string) => localCategory(locale, category),
      title: (name: string, variant: string) => productTitle(locale, name, variant),
  }),
    [locale],
  );
}
