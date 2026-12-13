"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { usePlanText } from "./planText";
import { useProducts } from "@/i18n/useProducts";
import { Link } from "@/i18n/navigation";
import { useMinutes } from "@/i18n/useMinutes";
import { useDay } from "@/i18n/useDay";
import { spellOut } from "@/lib/shorthand";
import type { Plan } from "@/lib/types";
import { buildMinutes, type Progress } from "@/lib/store";
import { floorSpace, totals } from "@/lib/plan/contents";
import { IArrowRight, IBox, ICheck, IClock, IExternal, IPeople, IPerson, IPrint, IRuler, ISparkle, IWrench } from "../art/Icons";
import { Dots } from "./ui";
import { SCAN_ENABLED } from "@/lib/site";

export default function CoverPanel({
  plan,
  via,
  resume,
  built,
  onStart,
  onResume,
  onReview,
  onOwnSteps,
}: {
  plan: Plan;
  via: "catalog" | "ai" | "guess" | "scan";
  resume: Progress | null;
  /** Finished at least once on this device. */
  built?: { at: number; ms?: number; full?: boolean } | null;
  onStart: () => void;
  onResume: () => void;
  onReview: () => void;
  /** A typical build stands in for this product: a key gets it worked out properly. */
  onOwnSteps?: { text: string; act: () => void };
}) {
  const tr = useTranslations("guide.cover");
  const fmtMin = useMinutes();
  const tg = useTranslations("guide");
  const tc = useTranslations("catalog.tools");
  const format = useFormatter();
  const day = useDay();
  const locale = useLocale();
  const products = useProducts();
  const text = usePlanText();
  const s = products.spec(plan.spec);
  const t = totals(plan);
  const resumable = resume && (resume.phase !== "cover" || resume.step > 0) && resume.phase !== "done";
  const official = `https://www.ikea.com/search/?q=${encodeURIComponent(s.name)}`;
  const tools = plan.tools.filter((x) => !x.optional && !x.included).map((x) => tc(`${x.id}.need`));
  return (
    <div className="pane cover">
      <div className="pane-scroll">
        <header className="pane-head">
          <p className="eyebrow">{s.brand ? `${s.brand}, ${locale === "en" ? s.category.toLowerCase() : s.category}` : s.category}</p>
          <h1 className="product-name">{s.name}</h1>
          <p className="product-variant">{s.variant}</p>
          {built && (
            <p className="built-pill">
              <ICheck size={15} strokeWidth={2.6} />
              {tr("built", { date: day(built.at) })}
              {(() => {
                const m = buildMinutes(built.ms, built.full, s.minutes);
                return m ? tr("builtIn", { time: fmtMin(m) }) : "";
              })()}
            </p>
          )}
        </header>

        {s.variants && s.variants.length > 1 && (
          <div className="chips sizes" role="list" aria-label={tr("otherSizes")}>
            {chipLabels(s.variants.map((v) => v.label)).map((label, i) => {
              const v = s.variants![i];
              return (
                <Link key={v.slug} href={`/build/${v.slug}`} className={"chip" + (v.slug === s.slug ? " on" : "")} role="listitem" replace>
                  {v.depth ? tr("depth", { label, depth: v.depth }) : label}
                </Link>
              );
            })}
          </div>
        )}

        <dl className="stats">
          <div>
            <dt>
              <IClock size={16} /> {tr("time")}
            </dt>
            <dd>{fmtMin(s.minutes)}</dd>
          </div>
          <div>
            <dt>
              {s.people === 2 ? <IPeople size={16} /> : <IPerson size={16} />} {tr("people")}
            </dt>
            <dd>{tr("peopleCount", { count: s.people === 2 ? "two" : "one" })}</dd>
          </div>
          <div>
            {/* the dots are the value, so the tile stays two lines in every language; the word is for hover and screen readers */}
            <dt>{tr("level")}</dt>
            <dd className="level" title={tr(`levels.${LEVELS[s.difficulty]}`)}>
              <Dots value={s.difficulty} />
              <span className="sr-only">{tr(`levels.${LEVELS[s.difficulty]}`)}</span>
            </dd>
          </div>
        </dl>

        <h3 className="section-title">{tr("before")}</h3>
        <ul className="prep">
          <li>
            <span className="prep-ico">
              <IRuler size={18} />
            </span>
            <span>{tr.rich("clear", { space: floorSpace(plan), b: (chunks) => <b>{chunks}</b> })}</span>
          </li>
          <li>
            <span className="prep-ico">
              <IBox size={18} />
            </span>
            <span>{tr.rich("totals", { panels: t.panels, fittings: t.fittings, steps: plan.steps.length, b: (chunks) => <b>{chunks}</b> })}</span>
          </li>
          {tools.length > 0 && (
            <li>
              <span className="prep-ico">
                <IWrench size={18} />
              </span>
              <span>{tr.rich("tools", { list: format.list(tools), b: (chunks) => <b>{chunks}</b> })}</span>
            </li>
          )}
          {t.twoAt.length > 0 && s.people === 1 && (
            <li>
              <span className="prep-ico">
                <IPeople size={18} />
              </span>
              <span>{tr("help", { steps: format.list(t.twoAt.slice(0, 2).map(String)) })}</span>
            </li>
          )}
          {s.watchOut?.slice(0, 2).map((w) => (
            <li key={w}>
              <span className="prep-ico">
                <ISparkle size={18} />
              </span>
              <span lang={text.lang(w)}>{text.t(w)}</span>
            </li>
          ))}
        </ul>

        {s.siblings && s.siblings.length > 0 && (
          <>
            <h3 className="section-title">{tr("others", { name: s.name })}</h3>
            <div className="chips">
              {s.siblings.slice(0, 6).map((v) => (
                <Link key={v.slug} href={`/build/${v.slug}`} className="chip ghost">
                  {v.label}
                </Link>
              ))}
            </div>
          </>
        )}

        {via === "scan" ? (
          <div className="callout note">
            <ISparkle size={18} />
            <div>
              <b>{s.custom?.fromCover ? tr("fromCoverTitle") : tr("fromManualTitle")}</b>
              <span>{s.custom?.fromCover ? tr("fromCoverText") + (SCAN_ENABLED ? tr("scanInside") : tr("keepManual")) : tr("fromManualText")}</span>
              {s.custom?.fromCover && SCAN_ENABLED && (
                <Link href="/scan" className="callout-link">
                  {tr("scanPages")}
                </Link>
              )}
            </div>
          </div>
        ) : (
          via !== "catalog" && (
            <div className="callout note">
              <ISparkle size={18} />
              <div>
                <b>{via === "ai" ? tr("aiTitle") : tr("guessTitle")}</b>
                <span>{via === "ai" ? tr("aiText") : tr("guessText")}</span>
                {via === "guess" && onOwnSteps && (
                  <button className="callout-link plain" onClick={onOwnSteps.act}>
                    {onOwnSteps.text}
                  </button>
                )}
              </div>
            </div>
          )
        )}
        <div className="cover-links">
          {via !== "scan" && (
            <a className="official" href={official} target="_blank" rel="noreferrer">
              {tr("findManual")} <IExternal size={15} />
            </a>
          )}
          <Link className="official" href={`/build/${s.slug}/print`}>
            <IPrint size={15} /> {tr("print")}
          </Link>
        </div>
        {locale !== "en" && !text.all(plan.steps.map((x) => x.title)) && <p className="cover-note">{tg("stepsEnglish")}</p>}
        <p className="cover-note">{tr("note")}</p>
      </div>
      <div className="pane-foot">
        {resumable ? (
          <>
            <button className="btn primary big" onClick={onResume}>
              <span>{resume.phase === "steps" ? tr("continueAt", { n: resume.step + 1 }) : tr("continue")}</span>
              <IArrowRight />
            </button>
            <div className="foot-row center">
              <button className="btn link" onClick={onStart}>
                {tr("restart")}
              </button>
            </div>
          </>
        ) : built ? (
          <>
            <button className="btn primary big" onClick={onStart} autoFocus>
              <span>{tr("another")}</span>
              <IArrowRight />
            </button>
            <div className="foot-row center">
              <button className="btn link" onClick={onReview}>
                {tr("review")}
              </button>
            </div>
          </>
        ) : (
          <button className="btn primary big" onClick={onStart} autoFocus>
            <span>{tr("start")}</span>
            <IArrowRight />
          </button>
        )}
      </div>
    </div>
  );
}

const LEVELS = ["easy", "easy", "medium", "patient"] as const;

function shortVariant(l: string) {
  return l
    .replace(/^[^,]+,\s*/, "")
    .replace(/^chest of /i, "")
    .replace(/^drawer unit, /i, "")
    .replace(/^shoe cabinet with /i, "");
}

/** Chip text per variant: the size, plus whatever sets a variant apart from a twin of the same size (sit/stand, 6 drawers, with storage). */
function chipLabels(labels: string[]) {
  const short = labels.map(shortVariant);
  return labels.map((l, i) => {
    const twins = labels.filter((_, j) => short[j] === short[i]).map((t) => t.split(",")[0].split(" "));
    if (twins.length < 2) return tidy(short[i]);
    const words = l.split(",")[0].split(" ");
    let k = 0;
    while (k < words.length && twins.every((t) => t[k] === words[k])) k++;
    const extra = words
      .slice(k)
      .join(" ")
      .replace(/\//g, " and ");
    return tidy(extra && extra !== short[i] ? `${extra}, ${short[i]}` : short[i]);
  });
}


/** IKEA's shorthand spelled out, first letter up. */
function tidy(t: string) {
  const s = spellOut(t)
    // a size never breaks across lines
    .replace(/ × /g, "\u00a0×\u00a0")
    .replace(/(\d) cm\b/g, "$1\u00a0cm");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

