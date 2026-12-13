"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePlanText } from "./planText";
import { useProducts } from "@/i18n/useProducts";
import { useLocale, useTranslations } from "next-intl";
import { Link, getPathname } from "@/i18n/navigation";
import type { Plan } from "@/lib/types";
import { catalogSpec } from "@/lib/catalog";
import { buildPlan } from "@/lib/plan";
import { stepContents, totals } from "@/lib/plan/contents";
import { cachedSpec, loadProgress } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import Thumb from "../Thumb";
import { LogoMark } from "../Logo";
import { HwArt } from "../art/Hardware";
import { ToolArt } from "../art/Tools";
import { IArrowLeft, IPeople, IPrint } from "../art/Icons";
import { useMinutes } from "@/i18n/useMinutes";
import { SITE_URL } from "@/lib/site";
import { useLabels } from "./labels";

const PER_PAGE = 6;

/** The whole guide on A4: what's in the box first, then six steps to a page, like the paper manual. */
export default function PrintGuide({ slug }: { slug: string }) {
  const t = useTranslations("guide.print");
  const mounted = useMounted();
  const plan = useMemo(() => {
    const spec = catalogSpec(slug) ?? (mounted ? (cachedSpec(slug) ?? loadProgress(slug)?.spec ?? null) : null);
    if (!spec) return null;
    try {
      return buildPlan({ ...spec, slug });
    } catch {
      return null;
    }
  }, [slug, mounted]);

  if (!plan)
    return (
      <div className="print-doc">
        <div className="print-bar">
          <Link href={`/build/${slug}`} className="btn ghost">
            <IArrowLeft size={18} /> {t("openFirst")}
          </Link>
        </div>
      </div>
    );
  return <Doc plan={plan} slug={slug} />;
}

function Doc({ plan, slug }: { plan: Plan; slug: string }) {
  const tr = useTranslations("guide.print");
  const fmtMin = useMinutes();
  const products = useProducts();
  const tg = useTranslations("guide");
  const label = useLabels();
  const locale = useLocale();
  // a generated string not translated yet is English
  const text = usePlanText();
  const english = locale !== "en" && !text.all(plan.steps.map((x) => x.title));
  const s = plan.spec;
  const t = totals(plan);
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const count = () => setReady(el.querySelectorAll(".print-step .thumb.ready").length);
    const mo = new MutationObserver(count);
    mo.observe(el, { subtree: true, attributes: true, attributeFilter: ["class"] });
    count();
    return () => mo.disconnect();
  }, []);
  const pages: number[][] = [];
  for (let i = 0; i < plan.steps.length; i += PER_PAGE) pages.push(plan.steps.slice(i, i + PER_PAGE).map((_, j) => i + j));
  const total = plan.steps.length;
  const done = ready >= total;
  const tools = plan.tools.filter((x) => !x.included);
  const url = SITE_URL.replace(/^https?:\/\//, "") + getPathname({ href: `/build/${slug}`, locale });
  const id = "print:" + s.name + s.variant;

  return (
    <div className="print-doc" ref={root}>
      <div className="print-bar">
        <Link href={`/build/${slug}`} className="btn round small" aria-label={tr("back")}>
          <IArrowLeft size={18} />
        </Link>
        <span className="print-status">{done ? tr("ready", { pages: pages.length + 1 }) : tr("drawing", { n: Math.min(total, ready + 1), total })}</span>
        <button className="btn primary" onClick={() => window.print()} disabled={!done}>
          <IPrint size={18} /> {tr("print")}
        </button>
      </div>

      <section className="print-page cover-page">
        <header className="pp-head">
          <LogoMark size={28} />
          <span>{tr("header")}</span>
        </header>
        <h1>{s.name}</h1>
        <p className="pp-variant">{products.variant(s.slug, s.variant)}</p>
        <p className="pp-facts">
          {tr("facts", { time: fmtMin(s.minutes), people: s.people === 2 ? "two" : "one", steps: total, panels: t.panels, fittings: t.fittings })}
        </p>
        <div className="pp-hero">
          <Thumb id={id} plan={plan} mode={{ kind: "assembled" }} w={640} h={420} />
        </div>
        {tools.length > 0 && (
          <>
            <h2>{tr("tools")}</h2>
            <ul className="pp-tools">
              {tools.map((x) => (
                <li key={x.id}>
                  <ToolArt id={x.id} size={44} />
                  <span>
                    {label.tool(x.id)}
                    {x.optional ? tr("niceToHave") : ""}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="pp-cols">
          <div>
            <h2>{tr("panels")}</h2>
            <ul className="pp-parts">
              {plan.parts
                .filter((p) => !p.extra)
                .map((p) => (
                  <li key={p.id}>
                    <b className="pp-label">{p.label}</b>
                    <span lang={text.lang(p.name)}>{text.t(p.name)}</span>
                    <em>{p.qty}&times;</em>
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h2>{tr("fittings")}</h2>
            <ul className="pp-hw">
              {plan.hardware.map((h) => (
                <li key={h.id}>
                  <span className="pp-hw-art">
                    <HwArt kind={h.kind} len={h.len} dia={h.dia} fit={36} />
                  </span>
                  <span>
                    {label.hw(h)} <small>{h.spec}</small>
                    {h.notIncluded ? <small>{tr("notInBox")}</small> : null}
                  </span>
                  <em>{h.qty}&times;</em>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <footer className="pp-foot">
          <span>{tr("follow", { url })}</span>
          <span>
            {english && `${tg("stepsEnglish")} `}
            {tr("disclaimer")}
          </span>
        </footer>
      </section>

      {pages.map((idx, p) => (
        <section key={p} className="print-page steps-page">
          <div className="pp-grid">
            {idx.map((i) => {
              const st = plan.steps[i];
              const c = stepContents(plan, i);
              return (
                <article key={i} className="print-step">
                  <div className="ps-top">
                    <b className="ps-n">{i + 1}</b>
                    {c.hardware.length > 0 && (
                      <span className="ps-hw">
                        {c.hardware.slice(0, 4).map(({ type, count }) => (
                          <span key={type.id}>
                            <HwArt kind={type.kind} len={type.len} dia={type.dia} fit={26} />
                            <b>{count}&times;</b>
                          </span>
                        ))}
                      </span>
                    )}
                    {st.people === 2 && (
                      <span className="ps-two" title={tr("two")}>
                        <IPeople size={18} />
                      </span>
                    )}
                  </div>
                  <Thumb id={id} plan={plan} mode={{ kind: "step", index: i }} w={520} h={360} className="ps-art" />
                  <p className="ps-title">
                    <span lang={text.lang(st.title)}>{text.t(st.title)}</span>
                    {st.repeat && st.repeat > 1 ? tr("repeat", { count: st.repeat }) : ""}
                  </p>
                </article>
              );
            })}
          </div>
          <footer className="pp-foot">
            <span>
              {s.name}, {products.variant(s.slug, s.variant)}
            </span>
            <span>
              {p + 2} / {pages.length + 1}
            </span>
          </footer>
        </section>
      ))}
    </div>
  );
}
