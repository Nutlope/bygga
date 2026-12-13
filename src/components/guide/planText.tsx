"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLocale } from "next-intl";
import type { PlanTexts } from "@/i18n/planText";

const Ctx = createContext<PlanTexts>({});

/** Hands a guide's translated strings (src/i18n/planText.ts) to everything that shows them. */
export function PlanTextProvider({ texts, children }: { texts: PlanTexts; children: ReactNode }) {
  return <Ctx.Provider value={texts}>{children}</Ctx.Provider>;
}

/**
 * A generated string in the visitor's language, when it has been translated, and the language it is in, so a
 * string still in English says so to screen readers (lang="en" on a German page).
 */
export function usePlanText() {
  const texts = useContext(Ctx);
  const english = useLocale() !== "en";
  return {
    t: (s: string) => texts[s] ?? s,
    lang: (s: string | undefined): "en" | undefined => (english && s && !texts[s] ? "en" : undefined),
    /** Whether every one of these strings is translated (the "steps are in English" notice goes then). */
    all: (strings: (string | undefined)[]) => strings.every((s) => !s || !!texts[s]),
  };
}
