/**
 * Reading and writing the guide catalogs (src/data/i18n/steps/<locale>/<catalog>.json, see src/i18n/planText.ts)
 * for the scripts and tests. Every catalog holds { messageId: text }, sorted by id, so a diff shows only what
 * changed. A family's own strings go in its catalog, strings several families share in common.json.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PRODUCTS, toSpec } from "@/lib/catalog";
import { buildPlan } from "@/lib/plan";
import { COMMON, catalogName, messageId, planStrings } from "@/i18n/planText";

const ROOT = path.join(import.meta.dirname, "../..");
export const STEPS_DIR = path.join(ROOT, "src/data/i18n/steps");
export const dirOf = (locale: string) => path.join(STEPS_DIR, locale);

/** Every English string of the guides, with the slugs that show it and the catalog it belongs in. */
export function guideStrings() {
  const slugs = new Map<string, Set<string>>();
  const families = new Map<string, Set<string>>();
  for (const e of PRODUCTS) {
    let strings: string[];
    try {
      strings = planStrings(buildPlan({ ...toSpec(e), slug: e.slug }));
    } catch {
      continue;
    }
    for (const s of strings) {
      if (!slugs.has(s)) slugs.set(s, new Set());
      if (!families.has(s)) families.set(s, new Set());
      slugs.get(s)!.add(e.slug);
      families.get(s)!.add(catalogName(e.family));
    }
  }
  const home = (s: string) => {
    const f = families.get(s);
    return f && f.size === 1 ? [...f][0] : COMMON;
  };
  return { slugs, home };
}

/** All of a language's catalogs as one map, id to text. */
export function readCatalogs(locale: string): Map<string, string> {
  const out = new Map<string, string>();
  const dir = dirOf(locale);
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    for (const [id, text] of Object.entries(JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Record<string, string>)) out.set(id, text);
  }
  return out;
}

/**
 * Write a language's catalogs from English text to text, each string in its catalog. Strings the guides no
 * longer use are dropped, and so are catalogs left empty.
 */
export function writeCatalogs(locale: string, texts: Record<string, string>, strings: ReturnType<typeof guideStrings>) {
  const files = new Map<string, Record<string, string>>();
  for (const en of strings.slugs.keys()) {
    const text = texts[en];
    if (!text) continue;
    const name = strings.home(en);
    if (!files.has(name)) files.set(name, {});
    files.get(name)![messageId(en)] = text;
  }
  const dir = dirOf(locale);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [name, entries] of files) {
    const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(sorted, null, 1) + "\n");
  }
  return files.size;
}
