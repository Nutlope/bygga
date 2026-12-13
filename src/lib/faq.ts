import type { StepKind } from "./types";

/**
 * Quick answers for each kind of step, by id. The question and answer of each id are in the
 * messages (help.faq.<id>.q and .a, src/messages/<locale>/help.json), so they read in the visitor's language.
 */
const COMMON = ["missing", "redo"] as const;

export const FAQ = {
  dowels: ["dowelStuck", "dowelDepth", "dowelGlue"],
  bolts: ["boltTight", "boltSpins"],
  cams: ["camStuck", "camWay", "camGap"],
  nails: ["nailBends", "nailCount"],
  square: ["squareDiagonals", "squareNoTape"],
  flip: ["flipTurn"],
  standup: ["standupWobbly"],
  shelves: ["shelfRocks", "shelfHeights"],
  anchor: ["anchorNeed", "anchorScrews", "anchorRent"],
  drawer: ["drawerBottom", "drawerSticks"],
  runners: ["runnersWay"],
  legs: ["legsWobble", "legsStraight"],
  doors: ["doorsGap", "doorsClosed"],
  hinges: ["hingeFlat"],
  slats: ["slatsLeft"],
  join: ["joinLineUp", "joinHold"],
  screws: ["screwBite", "screwDrill"],
} as const satisfies Partial<Record<StepKind, readonly string[]>>;

export type FaqId = (typeof COMMON)[number] | (typeof FAQ)[keyof typeof FAQ][number];

export function faqFor(kind: StepKind): FaqId[] {
  return [...((FAQ as Partial<Record<StepKind, readonly FaqId[]>>)[kind] ?? []), ...COMMON];
}
