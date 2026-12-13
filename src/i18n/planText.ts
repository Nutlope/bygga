/*
 * The generated guides in other languages. src/lib/plan writes every guide in English, and keeps doing so. A
 * translation is stored under a short hash of its English text (messageId), in one catalog per product family,
 * src/data/i18n/steps/<locale>/<catalog>.json, plus common.json for what several families share. That is the
 * layout translation platforms such as Crowdin read and write, with the English catalogs in the repo as the
 * source (npm run i18n:steps -- <locale> --sources rewrites them after a change to the generator). A string the
 * generator rewrites gets a new id, so it shows in English until it is translated again; no build ever waits
 * for a translation. The server hands each guide only the strings it shows, keyed by their English text.
 */
import { createHash } from "node:crypto";
import type { Plan } from "@/lib/types";
import { buildPlan } from "@/lib/plan";
import { catalogEntry, catalogSpec } from "@/lib/catalog";
import { routing, type Locale } from "./routing";

/** English text to its translation, as a guide's page gets it. */
export type PlanTexts = Record<string, string>;
/** Message id to translation, as a catalog file holds it. */
export type Catalog = Record<string, string>;

/** The languages that have guide catalogs. */
export const GUIDE_LOCALES: readonly Locale[] = ["de"];
/** The catalog of strings that more than one family uses. */
export const COMMON = "common";

/** The id a string is stored under: stable as long as the English text is. */
export const messageId = (en: string) => createHash("sha1").update(en).digest("hex").slice(0, 12);

/** The catalog a product family's own strings live in: the family's first word (all of PAX in pax.json). */
export const catalogName = (family: string) => family.split(" ")[0];

const loaded = new Map<string, Promise<Catalog>>();
function catalog(locale: Locale, name: string): Promise<Catalog> {
  const key = `${locale}/${name}`;
  let p = loaded.get(key);
  if (!p) {
    // only the catalogs a page asks for are loaded, once per server
    p = import(`@/data/i18n/steps/${locale}/${name}.json`).then(
      (m: { default: Catalog }) => m.default,
      () => ({}),
    );
    loaded.set(key, p);
  }
  return p;
}

/** Every string of a guide a visitor reads: step titles and details, part and fitting names, tips, tool notes, warnings. */
export function planStrings(plan: Plan): string[] {
  const out = new Set<string>();
  const add = (s: string | undefined) => s && out.add(s);
  for (const s of plan.steps) {
    add(s.title);
    add(s.detail);
  }
  for (const p of plan.parts) add(p.name);
  for (const h of plan.hardware) add(h.name);
  for (const t of plan.tools) add(t.why);
  for (const tip of Object.values(plan.spec.tips ?? {})) add(tip);
  for (const w of plan.spec.watchOut ?? []) add(w);
  return [...out];
}

/** A translation is usable when it has the English one's numbers and none of the house's forbidden dashes. */
export function acceptable(en: string, tr: unknown): tr is string {
  if (typeof tr !== "string" || !tr.trim() || /[–—]/.test(tr)) return false;
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", ".")).sort().join(" ");
  return nums(en) === nums(tr);
}

/** The translations of a catalog guide in a language, keyed by English text. Guides made on the spot (a scan, a key) stay English. */
export async function textsFor(locale: Locale, slug: string): Promise<PlanTexts> {
  if (locale === routing.defaultLocale || !GUIDE_LOCALES.includes(locale)) return {};
  const entry = catalogEntry(slug);
  const spec = catalogSpec(slug);
  if (!entry || !spec) return {};
  const [own, common] = await Promise.all([catalog(locale, catalogName(entry.family)), catalog(locale, COMMON)]);
  const out: PlanTexts = {};
  for (const s of planStrings(buildPlan({ ...spec, slug }))) {
    const id = messageId(s);
    const t = own[id] ?? common[id];
    if (t) out[s] = t;
  }
  return out;
}
