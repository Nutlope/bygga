/**
 * Product names in other languages (src/i18n/products.ts) and the search that finds them.
 * A guide without a name in a language only shows the English one, so gaps are reported, never failed.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIANTS, CATEGORIES } from "@/data/i18n/de";
import { PRODUCTS, catalogSpec } from "@/lib/catalog";
import { searchCatalog } from "@/lib/search";
import { localCategory, localVariant, localizeSpec, productTitle } from "@/i18n/products";

const rows = (text: string) => text.split("\n").filter(Boolean).map((l) => l.split("|"));

test("the German names are well formed and keep the house rules", () => {
  for (const [table, text] of [["VARIANTS", VARIANTS], ["CATEGORIES", CATEGORIES]] as const)
    for (const r of rows(text)) {
      assert.equal(r.length, 2, `${table}: ${r.join("|")}`);
      assert.ok(r[1].trim(), `${table}: ${r[0]} has no name`);
      assert.doesNotMatch(r[1], /[–—]/, `${table}: ${r[0]} has a dash`);
    }
});

test("German names cover the catalog (reported, not required)", (t) => {
  const named = new Set(rows(VARIANTS).map((r) => r[0]));
  const missing = PRODUCTS.filter((e) => !named.has(e.slug));
  const stale = [...named].filter((s) => !PRODUCTS.some((e) => e.slug === s));
  t.diagnostic(`de: ${PRODUCTS.length - missing.length} of ${PRODUCTS.length} guides named; stale rows: ${stale.length}`);
  if (missing.length) t.diagnostic(`stay English: ${missing.slice(0, 10).map((e) => e.slug).join(", ")}${missing.length > 10 ? ", ..." : ""}`);
});

test("a guide shows IKEA's German type, its sizes and siblings in German, and English stays as it was", () => {
  const s = catalogSpec("billy-80x202")!;
  const de = localizeSpec("de", s);
  assert.equal(de.variant, "Bücherregal, 80 × 202 cm");
  assert.equal(de.category, "Bücherregal");
  assert.ok(de.siblings?.some((x) => x.label === "Bücherregalkombination"));
  assert.ok(de.variants?.every((v) => !/Bookcase/.test(v.label)));
  assert.equal(de.slug, s.slug);
  assert.equal(localizeSpec("en", s), s);
  assert.equal(localVariant("de", "malm-3-drawers", "Chest of 3 drawers"), "Kommode mit 3 Schubladen");
  // a variant the guide was opened with that isn't the catalog's stays as it is
  assert.equal(localVariant("de", "billy-80x202", "Bookcase with doors"), "Bookcase with doors");
  assert.equal(localCategory("de", "Unknown thing"), "Unknown thing");
});

test("titles keep German nouns capitalised", () => {
  assert.equal(productTitle("en", "BILLY", "Bookcase, 80 × 202 cm"), "BILLY bookcase, 80 × 202 cm");
  assert.equal(productTitle("de", "BILLY", "Bücherregal, 80 × 202 cm"), "BILLY Bücherregal, 80 × 202 cm");
});

test("the search finds products by their German names, and still by their English ones", () => {
  const first = (q: string) => searchCatalog(q, 3).map((h) => h.entry.family);
  assert.ok(first("bücherregal").includes("billy"));
  assert.ok(first("Bücherregal").includes("billy"));
  assert.ok(first("kommode").length > 0);
  assert.ok(first("bookcase").includes("billy"));
});
