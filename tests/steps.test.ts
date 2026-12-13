/**
 * The generated guides in other languages (src/i18n/planText.ts and its catalogs). A string not translated yet
 * shows in English, so missing translations are reported, never failed: only a translation that would mislead,
 * or a catalog the platform tools could not read back, fails.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { acceptable, COMMON, GUIDE_LOCALES, messageId, textsFor } from "@/i18n/planText";
import { catalogSpec } from "@/lib/catalog";
import { buildPlan } from "@/lib/plan";
import { planStrings } from "@/i18n/planText";
import { dirOf, guideStrings, readCatalogs } from "../scripts/i18n/catalogs";

const STRINGS = guideStrings();

test("no two guide strings share an id", () => {
  const seen = new Map<string, string>();
  for (const en of STRINGS.slugs.keys()) {
    const id = messageId(en);
    assert.ok(!seen.has(id) || seen.get(id) === en, `${id}: ${JSON.stringify(seen.get(id))} and ${JSON.stringify(en)}`);
    seen.set(id, en);
  }
});

test("every catalog is a flat map of ids to text, and every translation keeps the English numbers and has no dashes", () => {
  for (const locale of GUIDE_LOCALES) {
    const dir = dirOf(locale);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      assert.match(f, /^[a-z0-9]+\.json$/, `${locale}/${f}: not a catalog name`);
      const entries = Object.entries(JSON.parse(readFileSync(path.join(dir, f), "utf8")));
      for (const [id, text] of entries) assert.ok(/^[0-9a-f]{12}$/.test(id) && typeof text === "string", `${locale}/${f}: ${id}`);
    }
    const stored = readCatalogs(locale);
    const bad = [...STRINGS.slugs.keys()].filter((en) => stored.has(messageId(en)) && !acceptable(en, stored.get(messageId(en))));
    assert.deepEqual(bad, [], `${locale}: translations with other numbers or a dash`);
  }
});

test("a guide gets only its own translations, and none in English", async () => {
  const plan = buildPlan({ ...catalogSpec("billy-80x202")!, slug: "billy-80x202" });
  const strings = new Set(planStrings(plan));
  const de = await textsFor("de", "billy-80x202");
  for (const k of Object.keys(de)) assert.ok(strings.has(k), `${k} is not in the guide`);
  // every stored translation of the guide arrives, from its family's catalog or the shared one
  const stored = readCatalogs("de");
  const expected = Object.fromEntries([...strings].filter((en) => stored.has(messageId(en))).map((en) => [en, stored.get(messageId(en))]));
  assert.deepEqual(de, expected);
  assert.deepEqual(await textsFor("en", "billy-80x202"), {});
  assert.deepEqual(await textsFor("de", "no-such-guide"), {});
});

test("the English source catalogs are up to date (reported, not required)", (t) => {
  const sources = readCatalogs("en");
  const behind = [...STRINGS.slugs.keys()].filter((en) => sources.get(messageId(en)) !== en).length;
  const extra = sources.size - (STRINGS.slugs.size - behind);
  if (behind || extra) t.diagnostic(`en: ${behind} strings missing from the source catalogs, ${extra} no longer used: npm run i18n:steps -- de --sources`);
});

test("how much of the guides is translated (reported, not required)", (t) => {
  for (const locale of GUIDE_LOCALES) {
    const stored = readCatalogs(locale);
    const done = [...STRINGS.slugs.keys()].filter((en) => stored.has(messageId(en))).length;
    const orphans = stored.size - done;
    t.diagnostic(`${locale}: ${done} of ${STRINGS.slugs.size} guide strings translated, ${orphans} no longer used (catalogs ${COMMON}.json and one per family)`);
  }
});
