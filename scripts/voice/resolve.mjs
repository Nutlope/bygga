import { statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = new URL("../../src/", import.meta.url);

const isFile = (p) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};

export async function resolve(spec, ctx, next) {
  const res = await find(spec, ctx, next);
  // the bundler imports JSON without `with { type: "json" }` (src/i18n/messages.ts), Node wants the attribute
  if (res.url.endsWith(".json")) return { ...res, importAttributes: { ...ctx.importAttributes, type: "json" } };
  return res;
}

async function find(spec, ctx, next) {
  let url = null;
  if (spec.startsWith("@/")) url = new URL(spec.slice(2), SRC).href;
  else if ((spec.startsWith("./") || spec.startsWith("../")) && ctx.parentURL?.startsWith("file:")) url = new URL(spec, ctx.parentURL).href;
  if (url) {
    const p = fileURLToPath(url);
    for (const c of [p, p + ".ts", p + ".tsx", p + "/index.ts"]) if (isFile(c)) return next(pathToFileURL(c).href, ctx);
  }
  try {
    return await next(spec, ctx);
  } catch (e) {
    // a package subpath without an exports map, written the bundler's way ("next/server" for next/server.js)
    if (e?.code === "ERR_MODULE_NOT_FOUND" && /^(@[\w.-]+\/)?[\w.-]+\/[\w./-]+$/.test(spec) && !spec.endsWith(".js")) return next(spec + ".js", ctx);
    throw e;
  }
}
