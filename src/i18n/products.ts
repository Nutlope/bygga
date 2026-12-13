/*
 * Product names in the visitor's language. The catalog and every guide are built in English; this only changes
 * what the page shows: a guide's variant ("Bücherregal, 80 × 202 cm"), our categories ("Bücherregal") and the
 * size and sibling labels built from them. The names come from IKEA's own listings in each market
 * (scripts/i18n/products.ts); what they don't name stays English.
 */
import * as de from "@/data/i18n/de";
import { catalogEntry } from "@/lib/catalog";
import type { ProductSpec } from "@/lib/types";
import { routing, type Locale } from "./routing";

type Names = { variants: Map<string, string>; categories: Map<string, string> };

/** Each language's generated names. A language without a file shows the English ones. */
const DATA: Partial<Record<Locale, { VARIANTS: string; CATEGORIES: string }>> = { de };

const parsed = new Map<Locale, Names>();
const lines = (text: string) => new Map(text.split("\n").filter(Boolean).map((l) => l.split("|") as [string, string]));
function names(locale: Locale): Names | null {
  const d = DATA[locale];
  if (!d) return null;
  let n = parsed.get(locale);
  if (!n) parsed.set(locale, (n = { variants: lines(d.VARIANTS), categories: lines(d.CATEGORIES) }));
  return n;
}

const head = (v: string) => v.split(",")[0].trim();

/** A guide's variant in that language, or the English one. */
export function localVariant(locale: Locale, slug: string | undefined, variant: string) {
  const own = slug ? names(locale)?.variants.get(slug) : undefined;
  // a guide's variant can be another one than the catalog's (a search for a type), which then stays as it is
  if (!own || !slug || catalogEntry(slug)?.variant !== variant) return variant;
  return own;
}

/** One of our categories in that language, or the English one. */
export function localCategory(locale: Locale, category: string) {
  return names(locale)?.categories.get(category) ?? category;
}

/** A size or sibling label that starts with the guide's type ("Bookcase, 80 × 202 cm") with that type in the language. */
export function localLabel(locale: Locale, slug: string, label: string) {
  const e = catalogEntry(slug);
  const own = names(locale)?.variants.get(slug);
  if (!e || !own) return label;
  // a label that is the whole variant (beds, sofas, corner units) takes the whole name, or its English tail would stay
  if (label === e.variant) return own;
  const from = head(e.variant);
  return label.startsWith(from) ? head(own) + label.slice(from.length) : label;
}

/** "BILLY bookcase" in English (a type reads lower case after the name), "BILLY Bücherregal" in German. */
export function productTitle(locale: Locale, name: string, variant: string) {
  return `${name} ${locale === "en" ? variant.toLowerCase() : variant}`;
}

/** A copy of a spec to show: variant, category, sizes and siblings in the language. Plans keep the English one. */
export function localizeSpec<S extends ProductSpec>(locale: Locale, s: S): S {
  if (locale === routing.defaultLocale || !names(locale)) return s;
  return {
    ...s,
    variant: localVariant(locale, s.slug, s.variant),
    category: localCategory(locale, s.category),
    variants: s.variants?.map((v) => ({ ...v, label: localLabel(locale, v.slug, v.label) })),
    siblings: s.siblings?.map((v) => ({ ...v, label: localCategory(locale, v.label) })),
  };
}

/** Every other language's names of a guide, for the search: "bücherregal" finds BILLY in any language. */
export function otherNames(slug: string, category: string): string[] {
  const out: string[] = [];
  for (const l of routing.locales) {
    const n = names(l);
    if (!n) continue;
    const v = n.variants.get(slug);
    if (v) out.push(v);
    const c = n.categories.get(category);
    if (c) out.push(c);
  }
  return out;
}
