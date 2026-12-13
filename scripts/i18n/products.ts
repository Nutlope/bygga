/**
 * Builds the product names of every guide in another language from IKEA's own listings there.
 *
 *   npm run ikea:fetch -- --market de && npm run i18n:products -- de
 *
 * A guide's variant ("Bookcase, 80 × 202 cm") becomes IKEA's product type in that market, found by the guide's
 * article numbers ("Bücherregal, 80 × 202 cm"). When IKEA has none, or only its shortened internal form
 * ("Hochschra m Glatü 1 Schub") or one with other counts than ours, the type comes from the language's glossary
 * (scripts/i18n/glossary/<locale>.json), written in IKEA's wording. The size stays ours, and the words after it
 * go through TAILS. Our own categories ("Bookcase") come from the glossary. What none of that finds stays
 * English, and is listed.
 *
 * Writes src/data/i18n/<locale>.ts. Only the product types ship, never IKEA's raw listings.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PRODUCTS } from "@/lib/catalog";
import { IKEA_ITEMS } from "@/data/ikea-items";
import { fold } from "@/lib/fold";

const locale = process.argv[2];
const ROOT = path.join(import.meta.dirname, "../..");
const FACTS = path.join(ROOT, `scripts/ikea/facts-${locale}.json`);
if (!locale || !existsSync(FACTS)) throw new Error(`no ${FACTS}: run npm run ikea:fetch -- --market ${locale ?? "<market>"} first`);

/** Words after the size in our variants, in each language: US bed sizes, seats, sides. Longest first. */
const TAILS: Record<string, [RegExp, string][]> = {
  de: [
    [/\bw storage boxes\b/g, "mit Aufbewahrungsboxen"],
    [/^(\d) storage boxes\b/g, "$1 Aufbewahrungsboxen"],
    [/\bw (\d) storage boxes\b/g, "mit $1 Aufbewahrungsboxen"],
    [/\bStandard Double\b/g, "Doppelbett"],
    [/\bStandard Single\b/g, "Einzelbett"],
    [/\bStandard King\b/g, "Kingsize"],
    [/\bFull\/Double\b/g, "Doppelbett"],
    [/\bQueen\b/g, "Queensize"],
    [/\bKing\b/g, "Kingsize"],
    [/\bTwin\b/g, "Einzelbett"],
    [/\bin\/outdoor\b/g, "drinnen/draußen"],
    [/\boutdoor\b/g, "für draußen"],
    [/(\d)-seat modular sofa\b/g, "$1er-Modulsofa"],
    [/(\d)-seat mod sofa w chaise longues?\b/g, "$1er-Modulsofa mit Récamiere"],
    [/(\d)-seat (?:with|w) chaise(?: longue| lng)?\b/g, "$1er mit Récamiere"],
    [/(\d)-seat with open end\b/g, "$1er mit offenem Abschluss"],
    [/(\d)-seat corner\b/g, "$1er-Ecke"],
    [/(\d)-seat armchair\b/g, "$1er-Sessel"],
    [/(\d)-seat\b/g, "$1er"],
    [/(\d) seat\b/g, "$1 Sitze"],
    [/\badd-on unit\b/g, "Anbauelement"],
    [/\bfixed height\b/g, "feste Höhe"],
    [/\bfoldable\b/g, "klappbar"],
    [/\bhigh\b/g, "hoch"],
    [/\bdrawers\b/g, "Schubladen"],
    [/\bleft\b/g, "links"],
    [/\bright\b/g, "rechts"],
  ],
};

const glossary = JSON.parse(readFileSync(path.join(import.meta.dirname, `glossary/${locale}.json`), "utf8")) as { types: Record<string, string>; categories: Record<string, string> };

/** IKEA's shortened internal type names ("Bettgest.m Federholzrahmen ausz.", "Hochschr f Of+Tü/3 Sch"). */
const SHORT = /\.\S|\.$|\b(m|f|u|w)\b|\+|\/(außen|innen)\b|\b(Elem|Schub|Sch|Tü|Glatü|Waschbeck|Hochschr|Unterschr)\b/;
/** IKEA's type says the same as ours when its numbers are ours ("Kommode mit 3 Schubladen" for "Chest of 3 drawers"). */
const nums = (t: string) => (t.match(/\d+/g) ?? []).join(" ");

const facts = JSON.parse(readFileSync(FACTS, "utf8")).products as { name: string; type: string; items: string[] }[];
const byItem = new Map<string, { name: string; type: string }>();
for (const f of facts) for (const i of f.items) if (!byItem.has(i)) byItem.set(i, f);
const items = new Map(IKEA_ITEMS.trim().split("\n").map((l) => { const [s, n] = l.split("|"); return [s, (n ?? "").split(" ").filter(Boolean)] as const; }));

const clean = (t: string) => t.replace(/\s+/g, " ").trim();
const head = (v: string) => v.split(",")[0].trim();
const tail = (v: string) => v.split(",").slice(1).join(",").trim();

/** The guide's own type in that market: by article number, from the same family. */
const own = new Map<string, string>();
for (const e of PRODUCTS) {
  const hit = (items.get(e.slug) ?? []).map((a) => byItem.get(a)).find((f) => f && fold(f.name) === e.family);
  const type = hit?.type ? clean(hit.type) : "";
  if (type && !SHORT.test(type) && nums(type) === nums(e.variant.split(",")[0])) own.set(e.slug, type);
}

const left = new Set<string>();
function translateTail(t: string) {
  let out = t;
  for (const [re, to] of TAILS[locale] ?? []) out = out.replace(re, to);
  // an English word still in it (US bed sizes, seats, storage) wants a line in TAILS
  if (/\b(with|w|and|seat|seats|storage|boxes?|chaise|longues?|lng|mod|sofa|corner|Twin|Standard|Single|Double|Full|Queen|King|left|right|high|outdoor|drawers?)\b/.test(out)) left.add(`${t} (${out})`);
  return out;
}

const variants: string[] = [];
const missing: string[] = [];
for (const e of PRODUCTS) {
  const type = own.get(e.slug) ?? glossary.types[head(e.variant)] ?? (head(e.variant) === e.category ? glossary.categories[e.category] : undefined);
  if (!type) {
    missing.push(`${e.slug}: ${e.variant}`);
    continue;
  }
  const t = tail(e.variant);
  variants.push(`${e.slug}|${t ? `${type}, ${translateTail(t)}` : type}`);
}
const categories = [...new Set(PRODUCTS.map((e) => e.category))].sort();
const named = categories.filter((c) => glossary.categories[c]).map((c) => `${c}|${glossary.categories[c]}`);

const out = path.join(ROOT, `src/data/i18n/${locale}.ts`);
writeFileSync(
  out,
  `// Generated by scripts/i18n/products.ts from IKEA's ${locale} product types. Do not edit by hand: fix the glossary or TAILS in scripts/i18n/products.ts.\n` +
    `// The variant of every guide IKEA names in this language: slug|variant\nexport const VARIANTS = \`${variants.join("\n")}\`;\n\n` +
    `// Our categories: English|${locale}\nexport const CATEGORIES = \`${named.join("\n")}\`;\n`,
);
console.log(`${variants.length} of ${PRODUCTS.length} guides named (${own.size} by article number), ${named.length} of ${categories.length} categories, into ${path.relative(ROOT, out)}`);
if (missing.length) console.log(`stay English:\n  ${missing.join("\n  ")}`);
const lostCats = categories.filter((c) => !glossary.categories[c]);
if (lostCats.length) console.log(`categories that stay English: ${lostCats.join(", ")}`);
if (left.size) console.log(`words after the size that stay English: ${[...left].join(" | ")}`);
