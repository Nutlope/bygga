/**
 * The interface in every language: messages, durations, sizes and the English only pages.
 *
 *   npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createTranslator } from "next-intl";
import { NextRequest } from "next/server";
import { MESSAGES } from "@/i18n/messages";
import { formatMinutes } from "@/i18n/useMinutes";
import { ENGLISH_ONLY, routing } from "@/i18n/routing";
import { catalogSpec } from "@/lib/catalog";
import proxy from "@/proxy";

const minutes = (locale: "en" | "de", min: number) => {
  const t = createTranslator({ locale, messages: MESSAGES[locale], namespace: "common.duration" });
  return formatMinutes((k, v) => t(k, v), min);
};

test("every language has every English string, with the same tags and no dashes", () => {
  execFileSync("node", ["--experimental-transform-types", "--no-warnings", "--import", "./scripts/voice/register.mjs", "scripts/i18n/check.ts"], { stdio: "pipe" });
});

test("durations read the visitor's way", () => {
  assert.equal(minutes("en", 45), "45 min");
  assert.equal(minutes("en", 60), "1 h");
  assert.equal(minutes("en", 80), "1 h 20 min");
  assert.equal(minutes("de", 45), "45 Min.");
  assert.equal(minutes("de", 60), "1 Std.");
  assert.equal(minutes("de", 80), "1 Std. 20 Min.");
});

test("sizes that share width and height carry their depth, not an English word", () => {
  const spec = catalogSpec("billy-80x202");
  assert.ok(spec?.variants);
  const twins = spec.variants.filter((v) => v.label.endsWith("80 × 202 cm"));
  assert.deepEqual(twins.map((v) => v.depth).sort(), [28, 39]);
  for (const v of spec.variants) assert.doesNotMatch(v.label, /deep/);
  const t = createTranslator({ locale: "de", messages: MESSAGES.de, namespace: "guide.cover" });
  assert.equal(t("depth", { label: "80 × 202 cm", depth: 28 }), "80 × 202 cm, 28 cm tief");
});

const get = (path: string, headers: Record<string, string> = {}) => proxy(new NextRequest(new URL(path, "http://localhost"), { headers }));

test("an English only page is served in English, whatever the visitor's language, and keeps their cookie", async () => {
  for (const page of ENGLISH_ONLY) {
    const r = await get(page, { cookie: "NEXT_LOCALE=de", "accept-language": "de" });
    assert.equal(r.headers.get("x-middleware-rewrite"), `http://localhost/${routing.defaultLocale}${page}`);
    assert.equal(r.headers.get("set-cookie"), null);
    for (const l of routing.locales.filter((l) => l !== routing.defaultLocale)) {
      const away = await get(`/${l}${page}`);
      assert.ok(away.status >= 300 && away.status < 400);
      assert.equal(away.headers.get("location"), `http://localhost${page}`);
    }
  }
});

test("a German visitor is sent to /de, an English one stays", async () => {
  assert.equal((await get("/", { "accept-language": "de-DE,de;q=0.9" })).headers.get("location"), "http://localhost/de");
  assert.equal((await get("/build/billy-80x202", { cookie: "NEXT_LOCALE=de" })).headers.get("location"), "http://localhost/de/build/billy-80x202");
  assert.equal((await get("/", { "accept-language": "en-GB" })).headers.get("location"), null);
});
