"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { Plan } from "@/lib/types";
import { catalogSpec } from "@/lib/catalog";
import { buildPlan } from "@/lib/plan";
import { panelMarks, takeApart } from "@/lib/plan/takeapart";
import { cachedSpec, loadProgress } from "@/lib/store";
import { usePack } from "@/lib/packStore";
import { useMounted } from "@/lib/useMounted";
import Thumb from "../Thumb";
import { HwArt } from "../art/Hardware";
import { TOOL_INFO, ToolArt } from "../art/Tools";
import { IArrowLeft, IPeople, IPrint } from "../art/Icons";

/** Taking a piece apart for a move: steps in reverse, a bag per set of fittings, tape marks for the panels, labels to print. */
export default function PackGuide({ slug }: { slug: string }) {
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
      <div className="pack-doc">
        <div className="print-bar">
          <Link href={`/build/${slug}`} className="btn ghost">
            <IArrowLeft size={18} /> Open the guide first
          </Link>
        </div>
      </div>
    );
  return <Doc plan={plan} slug={slug} />;
}

function Doc({ plan, slug }: { plan: Plan; slug: string }) {
  const s = plan.spec;
  const { steps, bags } = useMemo(() => takeApart(plan), [plan]);
  const marks = useMemo(() => panelMarks(plan), [plan]);
  const { checked, toggle, reset } = usePack(slug);
  const id = "pack:" + s.name + s.variant;
  const tools = plan.tools.filter((x) => !x.included);

  const total = steps.reduce((n, st) => n + st.hardware.length, 0);
  const done = steps.reduce((n, st) => n + st.hardware.filter((h) => checked[`${st.from}:${h.type.id}`]).length, 0);
  const bagProgress = (n: number) => {
    const mine = steps.filter((st) => st.bag === n);
    const all = mine.reduce((c, st) => c + st.hardware.length, 0);
    const got = mine.reduce((c, st) => c + st.hardware.filter((h) => checked[`${st.from}:${h.type.id}`]).length, 0);
    return { all, got };
  };

  return (
    <div className="pack-doc">
      <div className="print-bar">
        <Link href={`/build/${slug}`} className="btn round small" aria-label="Back to the guide">
          <IArrowLeft size={18} />
        </Link>
        <span className="print-status">
          {s.name}, {s.variant}: {done} of {total} fittings bagged
        </span>
        <button className="btn primary" onClick={() => window.print()}>
          <IPrint size={18} /> Print labels
        </button>
      </div>

      <div className="pack-screen">
        <section className="pack-card">
          <h1>Take it apart</h1>
          <p className="pack-lead">
            The assembly steps run backwards. Every screw, dowel and cam lock goes into a labelled bag as it comes out, and each panel gets a tape mark, so building it again at the other end is the normal guide with nothing missing.
          </p>
          <h2>Have ready</h2>
          <ul className="pack-ready">
            <li>
              {bags.length} zip bags (or small envelopes) and a marker
            </li>
            <li>Masking tape, to mark {marks.reduce((n, m) => n + m.marks.length, 0)} panels</li>
            <li>One box or tote that stays shut until the move is over</li>
            {tools.map((x) => (
              <li key={x.id}>
                <ToolArt id={x.id} size={28} /> {TOOL_INFO[x.id].name}
              </li>
            ))}
          </ul>
          <h2>Mark the panels first</h2>
          <p className="pack-hint">Before anything comes apart, stick a tape mark on the back edge of each panel. Same letters as the assembly guide.</p>
          <ul className="pack-marks">
            {marks.map(({ part, marks: ms }) => (
              <li key={part.id}>
                <b className="pp-label">{part.label}</b>
                <span>{part.name}</span>
                <em>{ms.join(", ")}</em>
              </li>
            ))}
          </ul>
        </section>

        {steps.map((st, k) => {
          const two = plan.steps[st.from].people === 2;
          return (
            <section key={st.from} className="pack-card pack-step">
              <div className="pack-step-head">
                <b className="ps-n">{k + 1}</b>
                <h3>{st.title}</h3>
                {two && (
                  <span className="ps-two" title="Two people">
                    <IPeople size={18} />
                  </span>
                )}
              </div>
              <Thumb id={id} plan={plan} mode={{ kind: "step", index: st.from }} w={520} h={360} className="ps-art" lazy />
              <p className="pack-hint">
                Undoes assembly step {st.from + 1}: {st.was}
              </p>
              {st.hardware.length > 0 && (
                <ul className="pack-hw">
                  {st.hardware.map(({ type, count }) => {
                    const key = `${st.from}:${type.id}`;
                    const on = !!checked[key];
                    return (
                      <li key={type.id}>
                        <label className={on ? "on" : ""}>
                          <input type="checkbox" checked={on} onChange={() => toggle(key)} />
                          <span className="pp-hw-art">
                            <HwArt kind={type.kind} len={type.len} dia={type.dia} fit={36} />
                          </span>
                          <span>
                            {count}&times; {type.name} <small>{type.spec}</small>
                          </span>
                          <em>Bag {st.bag}</em>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}

        <section className="pack-card">
          <h2>Before you close the box</h2>
          <ul className="pack-bags">
            {bags.map((b) => {
              const p = bagProgress(b.n);
              return (
                <li key={b.n} className={p.got === p.all ? "full" : ""}>
                  <b>Bag {b.n}</b>
                  <span>{b.name}</span>
                  <em>
                    {p.got} of {p.all} ticked
                  </em>
                </li>
              );
            })}
          </ul>
          <button className="btn ghost" onClick={reset}>
            Start the checklist again
          </button>
        </section>
      </div>

      <section className="print-page pack-labels">
        <header className="pp-head">
          <span>
            {s.name}, {s.variant}
          </span>
          <span>Cut out and tape to each bag</span>
        </header>
        <div className="pack-label-grid">
          {bags.map((b) => (
            <article key={b.n} className="pack-label">
              <h4>
                Bag {b.n} of {bags.length}
              </h4>
              <p className="pl-name">
                {s.name} {s.variant}
              </p>
              <ul>
                {b.hardware.map(({ type, count }) => (
                  <li key={type.id}>
                    <b>{count}&times;</b> {type.name} <small>{type.spec}</small>
                  </li>
                ))}
              </ul>
              <p className="pl-use">
                Assembly {b.forSteps.length > 1 ? "steps" : "step"} {b.forSteps.join(", ")}
              </p>
            </article>
          ))}
        </div>
        <h2>Panel tape marks</h2>
        <div className="pack-tape-grid">
          {marks.flatMap(({ part, marks: ms }) => ms.map((m) => (
            <span key={part.id + m} className="pack-tape">
              <b>{m}</b> <small>{part.name}</small>
            </span>
          )))}
        </div>
        <footer className="pp-foot">
          <span>Not affiliated with IKEA. Check each step against the paper manual.</span>
        </footer>
      </section>
    </div>
  );
}
