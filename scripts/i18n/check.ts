/**
 * Checks the interface translations in src/messages against English, the source language.
 *
 *   npm run i18n:check
 *
 * Fails when a language misses a key English has or has one English doesn't, when a string has other
 * <tags> than the English one, or when a string holds an em or en dash. Points out a string that uses an
 * {argument} the English one doesn't, which only works when the code passes it.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { ENGLISH_ONLY_MESSAGES } from "@/i18n/routing";

const DIR = path.join(import.meta.dirname, "../../src/messages");
/** Areas that stay English in every language: no translation may exist. */
const ENGLISH_ONLY: readonly string[] = ENGLISH_ONLY_MESSAGES;
const SOURCE = "en";
const problems: string[] = [];
const notes: string[] = [];

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, v);
    else for (const [kk, vv] of flatten(v, key)) out.set(kk, vv);
  }
  return out;
}

function load(locale: string) {
  const all = new Map<string, string>();
  for (const file of readdirSync(path.join(DIR, locale)).filter((f) => f.endsWith(".json")).sort()) {
    const ns = file.replace(/\.json$/, "");
    if (locale !== SOURCE && ENGLISH_ONLY.includes(ns)) problems.push(`${locale}: ${file} must not exist, ${ns} stays English`);
    const tree = JSON.parse(readFileSync(path.join(DIR, locale, file), "utf8")) as Tree;
    for (const [k, v] of flatten(tree, ns)) all.set(k, v);
  }
  return all;
}

/** The argument names of an ICU message: `{name}` and `{count, plural, ...}`, but not the text of a branch. */
function args(s: string) {
  const found = new Set<string>();
  let i = 0;
  // reads text until the closing brace of the branch it is in (or the end), collecting the arguments it holds
  function text() {
    while (i < s.length && s[i] !== "}") {
      // an apostrophe quotes only before a brace or another apostrophe ("isn't" is plain text)
      if (s[i] === "'" && /['{}]/.test(s[i + 1] ?? "")) i = s.indexOf("'", i + 2) + 1 || s.length;
      else if (s[i] === "{") argument();
      else i++;
    }
  }
  function argument() {
    i++;
    const m = /^\s*(\w+)\s*(?:,\s*(\w+)\s*)?/.exec(s.slice(i))!;
    found.add(m[1]);
    i += m[0].length;
    if (s[i] === ",") i++;
    if (m[2] === "plural" || m[2] === "select" || m[2] === "selectordinal") {
      // branches: a key (one, other, =0, any word) and its text in braces
      while (i < s.length && s[i] !== "}") {
        if (s[i] === "{") {
          i++;
          text();
          i++;
        } else i++;
      }
    } else while (i < s.length && s[i] !== "}") i++;
    i++;
  }
  text();
  return [...found].sort();
}

const tags = (s: string) => [...new Set([...s.matchAll(/<(\w+)>/g)].map((m) => m[1]))].sort().join(",");

const source = load(SOURCE);
const locales = readdirSync(DIR).filter((d) => d !== SOURCE && !d.startsWith("."));
for (const [locale, strings] of [[SOURCE, source] as const, ...locales.map((l) => [l, load(l)] as const)]) {
  for (const [k, v] of strings) {
    if (/[–—]/.test(v)) problems.push(`${locale}: ${k} has an em or en dash`);
    if (locale === SOURCE) continue;
    const en = source.get(k);
    if (en === undefined) problems.push(`${locale}: ${k} is not in English`);
    else {
      // a language may leave out an argument it has no use for (English "a" or "an"); one English doesn't use
      // is only fine when the code passes it anyway, which this check can't see, so it is only pointed out
      const known = new Set(args(en));
      const extra = args(v).filter((a) => !known.has(a));
      if (extra.length) notes.push(`${locale}: ${k} uses {${extra.join("}, {")}}, which the English string doesn't: make sure the code passes it`);
      if (tags(en) !== tags(v)) problems.push(`${locale}: ${k} has other tags than English (<${tags(en)}> vs <${tags(v)}>)`);
    }
  }
  if (locale !== SOURCE) for (const k of source.keys()) if (!strings.has(k) && !ENGLISH_ONLY.includes(k.split(".")[0])) problems.push(`${locale}: ${k} is missing`);
}

if (notes.length) console.warn(notes.join("\n"));
console.log(`${source.size} strings in English, checked ${locales.join(", ") || "no other language"}.`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
