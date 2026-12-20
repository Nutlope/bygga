import type { HwType, PartType, Plan } from "../types";
import { stepContents } from "./contents";

type Rule = [re: RegExp, to: string, swap?: [RegExp, string][]];

const INTO: [RegExp, string] = [/\binto\b/g, "out of"];
const ONTO: [RegExp, string] = [/\bonto\b/g, "off"];
const TO: [RegExp, string] = [/\bto\b/g, "from"];
const ON: [RegExp, string] = [/\bon\b/g, "from"];

/** Leading verb of an assembly title and how to undo it, with the words that flip alongside. First match wins. */
const RULES: Rule[] = [
  [/^screw (in|on)\b/i, "Unscrew"],
  [/^screw\b/i, "Unscrew", [ONTO, INTO, TO]],
  [/^bolt (on|in)\b/i, "Unbolt"],
  [/^bolt\b/i, "Unbolt", [ONTO, INTO, TO]],
  [/^tighten\b/i, "Loosen"],
  [/^lock\b/i, "Unlock"],
  [/^(push|tap|knock)\b/i, "Pull", [INTO, ONTO]],
  [/^click\b/i, "Unclick", [INTO, ONTO]],
  [/^clip\b/i, "Unclip", [INTO, ONTO]],
  [/^hook (on|onto)\b/i, "Unhook"],
  [/^hook\b/i, "Unhook", [ONTO, INTO]],
  [/^hang\b/i, "Take down", [ON]],
  [/^slide\b/i, "Slide", [ONTO]],
  [/^fit\b/i, "Remove", [INTO, ONTO]],
  [/^fix\b/i, "Unfix", [ONTO, TO]],
  [/^fasten\b/i, "Unfasten", [ONTO, TO]],
  [/^attach\b/i, "Detach", [ONTO, TO]],
  [/^join\b/i, "Separate", [TO]],
  [/^add\b/i, "Remove"],
  [/^stick\b/i, "Peel off", [ONTO, ON]],
  [/^(lower|set|lay)\b/i, "Lift off", [ONTO, ON]],
  [/^drop\b/i, "Lift out"],
  [/^plug\b/i, "Unplug"],
  [/^zip\b/i, "Unzip"],
  [/^close\b/i, "Open"],
  [/^fold\b/i, "Unfold"],
  [/^unfold\b/i, "Fold"],
  [/^stand it up\b/i, "Lay it down"],
];

/** Motions that read the same both ways. */
const KEEP = /^(turn (it|them) (over|upside|face|round)|flip|check|level|mark|line|adjust|tip|open|take|unpack|build|lift|swing|pin|tuck|drill|bend)\b/i;

/** Words that make a reversed sentence ungrammatical ("lift out the back in"), so those titles fall back to "Undo:". Tested on the original wording. */
const AWKWARD = /\b(in|down|up|out|together|over|inside|through|across|around)\b/i;

/** "Screw the legs onto the top" becomes "Unscrew the legs off the top"; anything unclear becomes "Undo: ..." with the original words. */
export function takeApartTitle(title: string): string {
  const t = title.trim();
  if (KEEP.test(t)) return t;
  for (const [re, to, swap = []] of RULES) {
    const m = re.exec(t);
    if (!m) continue;
    const rest = t.slice(m[0].length).trim();
    if (AWKWARD.test(rest)) break;
    let out = rest;
    for (const [a, b] of swap) out = out.replace(a, b);
    return `${to} ${out}`.trim();
  }
  return `Undo: ${t}`;
}

export interface TakeApartStep {
  /** Index of the assembly step this undoes. */
  from: number;
  title: string;
  was: string;
  /** Fittings that come out in this step, to drop in a bag. */
  hardware: { type: HwType; count: number }[];
  /** Panels that come free in this step. */
  parts: { type: PartType; count: number }[];
  /** Bag these fittings go in, if any. */
  bag?: number;
}

export interface Bag {
  n: number;
  /** Assembly step numbers (1 based) these fittings belong to. */
  forSteps: number[];
  hardware: { type: HwType; count: number }[];
  /** Short name for the label, like "Cam locks and dowels". */
  name: string;
}

/** Same steps, last to first. Steps that free the same kinds of fittings share one bag, so you carry fewer. */
export function takeApart(plan: Plan): { steps: TakeApartStep[]; bags: Bag[] } {
  const bags: Bag[] = [];
  const byKey = new Map<string, Bag>();
  const steps: TakeApartStep[] = [];
  for (let i = plan.steps.length - 1; i >= 0; i--) {
    const st = plan.steps[i];
    const c = stepContents(plan, i);
    const hardware = c.hardware.filter((h) => !h.type.notIncluded);
    let bag: number | undefined;
    if (hardware.length) {
      const key = hardware.map((h) => h.type.id).sort().join("|");
      let b = byKey.get(key);
      if (b) {
        b.forSteps.push(i + 1);
        b.hardware = b.hardware.map((h) => ({ type: h.type, count: h.count + (hardware.find((x) => x.type.id === h.type.id)?.count ?? 0) }));
      } else {
        b = { n: bags.length + 1, forSteps: [i + 1], hardware: hardware.map((h) => ({ ...h })), name: bagName(hardware.map((h) => h.type)) };
        byKey.set(key, b);
        bags.push(b);
      }
      bag = b.n;
    }
    steps.push({ from: i, title: takeApartTitle(st.title), was: st.title, hardware, parts: c.parts, bag });
  }
  for (const b of bags) b.forSteps.sort((x, y) => x - y);
  return { steps, bags };
}

function bagName(types: HwType[]) {
  const names = [...new Set(types.map((t) => t.name.toLowerCase()))];
  const head = names.slice(0, 2).join(" and ");
  return head.charAt(0).toUpperCase() + head.slice(1) + (names.length > 2 ? " and more" : "");
}

/** Tape marks for the panels: A1, A2, B1 and so on, so each goes back where it came from. */
export function panelMarks(plan: Plan): { part: PartType; marks: string[] }[] {
  return plan.parts
    .filter((p) => !p.extra)
    .map((p) => ({ part: p, marks: Array.from({ length: p.qty }, (_, i) => (p.qty > 1 ? `${p.label}${i + 1}` : p.label)) }));
}
