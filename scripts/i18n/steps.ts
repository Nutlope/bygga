/**
 * Translates the generated guides (src/lib/plan) into another language, into the catalogs in
 * src/data/i18n/steps/<locale>/ (one per product family, plus common.json; see src/i18n/planText.ts).
 *
 *   npm run i18n:steps -- de                      how much of every guide is translated, nothing else
 *   npm run i18n:steps -- de --translate          translate what is missing (TOGETHER_API_KEY from .env.local)
 *   npm run i18n:steps -- de --translate --slugs billy-80x202,malm-3-drawers --limit 500
 *   npm run i18n:steps -- de --export [--size 400] [--short]   write what is missing as chunks for agents to translate
 *   npm run i18n:steps -- de --import                         check the agents' translations and keep the good ones
 *   npm run i18n:steps -- de --sources                        rewrite the English catalogs (src/data/i18n/steps/en/), the
 *                                                             source files a platform such as Crowdin reads from the repo
 *   npm run i18n:steps -- de --show billy                     a catalog in English and in the language, side by side
 *
 * The plans stay English. Every string a visitor reads (src/i18n/planText.ts planStrings) is stored under a hash
 * of its English text, so a string the generator changes simply shows in English until it is translated again; no
 * build ever waits for a translation. Translations are checked before they are kept: the same numbers as the
 * English, no dashes, nothing empty. Short names (parts, fittings) go first, and a batch is handed the names
 * it uses, so a part is called the same in its steps as in the parts list.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PRODUCTS, toSpec } from "@/lib/catalog";
import { buildPlan } from "@/lib/plan";
import { acceptable, messageId, planStrings } from "@/i18n/planText";
import { dirOf, guideStrings, readCatalogs, STEPS_DIR, writeCatalogs } from "./catalogs";

const ROOT = path.join(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const locale = args[0];
const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
if (!locale || locale === "en" || !existsSync(dirOf(locale))) throw new Error(`no ${dirOf(locale)}: create the folder to start a language`);

/** How each language is written: scripts/i18n/style/<locale>.md, for the model and for agents alike. */
const STYLE_FILE = path.join(ROOT, `scripts/i18n/style/${locale}.md`);
const STYLE = existsSync(STYLE_FILE) ? readFileSync(STYLE_FILE, "utf8") : `Translate into the language with the code ${locale}.`;
/** Where --export puts its chunks for agents to translate, and --import reads them back (not in git). */
const WORK = path.join(ROOT, `scripts/i18n/work/${locale}`);

/** Every string of every guide, and the catalog it belongs in. */
const STRINGS = guideStrings();
/** The translations so far, by English text. */
const memory: Record<string, string> = {};
const stored = readCatalogs(locale);
for (const en of STRINGS.slugs.keys()) {
  const t = stored.get(messageId(en));
  if (t) memory[en] = t;
}
// a translation file in the earlier layout (English text as the key) is taken over once
const LEGACY = path.join(STEPS_DIR, `${locale}.json`);
if (existsSync(LEGACY)) Object.assign(memory, JSON.parse(readFileSync(LEGACY, "utf8")));
const save = () => {
  writeCatalogs(locale, memory, STRINGS);
  rmSync(LEGACY, { force: true });
};

/** Every string of the guides asked for (all of them by default), with how many guides use it. */
function collect(slugs?: string[]) {
  const uses = new Map<string, number>();
  const pick = slugs ? PRODUCTS.filter((e) => slugs.includes(e.slug)) : PRODUCTS;
  for (const e of pick) {
    let strings: string[];
    try {
      strings = planStrings(buildPlan({ ...toSpec(e), slug: e.slug }));
    } catch {
      continue;
    }
    for (const s of strings) uses.set(s, (uses.get(s) ?? 0) + 1);
  }
  return uses;
}

function env(name: string) {
  if (process.env[name]) return process.env[name];
  for (const f of [".env.local", ".env"]) {
    const p = path.join(ROOT, f);
    if (!existsSync(p)) continue;
    const m = readFileSync(p, "utf8").match(new RegExp(`^${name}=(.*)$`, "m"));
    if (m?.[1]?.trim()) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const MODEL = env("TOGETHER_TRANSLATE_MODEL") ?? "openai/gpt-oss-120b";

async function translate(batch: string[]): Promise<Record<string, string>> {
  const key = env("TOGETHER_API_KEY");
  if (!key) throw new Error("set TOGETHER_API_KEY in .env.local");
  const user = JSON.stringify({
    names: namesFor(batch),
    items: batch.map((en, i) => ({ i, en })),
  });
  const body = {
    model: MODEL,
    temperature: 0.2,
    max_tokens: 8000,
    response_format: { type: "json_object" },
    ...(MODEL.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
    messages: [
      {
        role: "system",
        content: `${STYLE}\nKeep every number, letter label and unit exactly as in the English. Never use em or en dashes. Use the given translations of names wherever those names appear. Answer with JSON only: {"items":[{"i":0,"t":"translation"}]}, one item for every input item.`,
      },
      { role: "user", content: user },
    ],
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch("https://api.together.xyz/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401 || res.status === 402 || res.status === 403) throw new Error(`Together refused the key (${res.status})`);
    if (!res.ok) {
      await new Promise((r) => setTimeout(r, 3000 * attempt));
      continue;
    }
    const j = await res.json();
    try {
      const items = JSON.parse(j.choices[0].message.content).items as { i: number; t: string }[];
      const out: Record<string, string> = {};
      for (const it of items) if (batch[it.i] !== undefined && acceptable(batch[it.i], it.t)) out[batch[it.i]] = it.t.trim();
      return out;
    } catch {
      continue;
    }
  }
  return {};
}

/** Names first (short), then the strings most guides share. */
const order = (list: string[], uses: Map<string, number>) =>
  list.sort((a, b) => a.split(" ").length - b.split(" ").length || (uses.get(b) ?? 0) - (uses.get(a) ?? 0));
const isName = (s: string) => s.split(" ").length <= 4;

/** The translated names a list of strings uses, so a part is called the same everywhere. */
function namesFor(list: string[], max = 80) {
  return Object.fromEntries(
    Object.entries(memory)
      .filter(([en]) => isName(en) && list.some((s) => s !== en && s.toLowerCase().includes(en.toLowerCase())))
      .slice(0, max),
  );
}

/**
 * Chunks of missing strings for agents: work/<locale>/NNN.json holds {"names": {...}, "items": {"0": "English", ...}}
 * and the agent writes NNN.out.json as {"0": "translation", ...}. With --short only the names go out, which should
 * be translated (and imported) before the sentences that use them.
 */
function exportChunks(queue: string[]) {
  const size = Number(opt("--size") ?? 400);
  const list = args.includes("--short") ? queue.filter(isName) : queue;
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  let n = 0;
  for (let i = 0; i < list.length; i += size, n++) {
    const items = list.slice(i, i + size);
    const chunk = { names: namesFor(items, 200), items: Object.fromEntries(items.map((en, j) => [j, en])) };
    writeFileSync(path.join(WORK, `${String(n).padStart(3, "0")}.json`), JSON.stringify(chunk, null, 1) + "\n");
  }
  writeFileSync(path.join(WORK, "STYLE.md"), STYLE);
  console.log(`wrote ${n} chunks of up to ${size} strings (${list.length} in all) to ${path.relative(ROOT, WORK)}`);
}

function importChunks() {
  if (!existsSync(WORK)) throw new Error(`nothing to import: run --export first`);
  let kept = 0;
  let refused = 0;
  for (const f of readdirSync(WORK).filter((f) => /^\d+\.json$/.test(f)).sort()) {
    const out = path.join(WORK, f.replace(".json", ".out.json"));
    if (!existsSync(out)) continue;
    const items: Record<string, string> = JSON.parse(readFileSync(path.join(WORK, f), "utf8")).items;
    let answers: Record<string, unknown>;
    try {
      answers = JSON.parse(readFileSync(out, "utf8"));
    } catch {
      console.log(`  ${f}: the translation is not valid JSON, skipped`);
      continue;
    }
    for (const [i, en] of Object.entries(items)) {
      const tr = answers[i];
      if (tr === undefined) continue;
      if (acceptable(en, tr)) {
        memory[en] = tr.trim();
        kept++;
      } else {
        refused++;
        if (refused <= 20) console.log(`  refused ${f} #${i}: ${JSON.stringify(en)} -> ${JSON.stringify(tr)}`);
      }
    }
  }
  save();
  console.log(`kept ${kept}, refused ${refused}; refused and missing strings stay English until the next export`);
}

/** The English catalogs, the source files a translation platform such as Crowdin reads from the repo. */
function sources() {
  const english = Object.fromEntries([...STRINGS.slugs.keys()].map((en) => [en, en]));
  const n = writeCatalogs("en", english, STRINGS);
  console.log(`wrote ${n} English catalogs to ${path.relative(ROOT, dirOf("en"))}`);
}

/** A catalog in English and in the language, side by side, for proofreading. */
function show(name: string) {
  const rows = [...STRINGS.slugs.keys()].filter((en) => STRINGS.home(en) === name);
  if (!rows.length) throw new Error(`no catalog called ${name}`);
  for (const en of rows) console.log(`${messageId(en)}\n  en: ${en}\n  ${locale}: ${memory[en] ?? "(missing)"}`);
}

async function main() {
  if (existsSync(LEGACY)) {
    save();
    console.log(`moved ${path.relative(ROOT, LEGACY)} into the catalogs`);
  }
  if (args.includes("--sources")) return sources();
  if (opt("--show")) return show(opt("--show")!);
  const slugs = opt("--slugs")?.split(",");
  const uses = collect(slugs);
  const all = [...uses.keys()];
  const missing = all.filter((s) => !memory[s]);
  const words = (list: string[]) => list.reduce((n, s) => n + s.split(" ").length, 0);
  console.log(`${locale}: ${all.length - missing.length} of ${all.length} strings translated (${missing.length} missing, ${words(missing)} words)`);
  if (args.includes("--import")) return importChunks();
  if (args.includes("--export")) return exportChunks(order(missing, uses));
  if (!args.includes("--translate")) return;

  const limit = Number(opt("--limit") ?? Infinity);
  const queue = order(missing, uses).slice(0, limit);
  const SIZE = 30;
  const PARALLEL = 4;
  let done = 0;
  let kept = 0;
  for (let i = 0; i < queue.length; i += SIZE * PARALLEL) {
    const batches: string[][] = [];
    for (let b = 0; b < PARALLEL && i + b * SIZE < queue.length; b++) batches.push(queue.slice(i + b * SIZE, i + (b + 1) * SIZE));
    const results = await Promise.all(batches.map(translate));
    for (const r of results) {
      Object.assign(memory, r);
      kept += Object.keys(r).length;
    }
    done += batches.flat().length;
    save();
    console.log(`  ${done} of ${queue.length} sent, ${kept} kept`);
  }
  console.log(`kept ${kept} of ${queue.length}; the rest stays English until the next run`);
}

await main();
