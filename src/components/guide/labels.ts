"use client";

import { useTranslations } from "next-intl";
import { usePlanText } from "./planText";
import type { HwKind, ToolId, WarnId } from "@/lib/types";
import enCatalog from "@/messages/en/catalog.json";

/**
 * Display names for the plan's tools, warnings and fittings in the visitor's language. The plan itself stays
 * English: a fitting with its kind's general name is translated here, one with a name of its own through the
 * guide's translations (src/i18n/planText.ts).
 */
export function useLabels() {
  const t = useTranslations("catalog");
  const text = usePlanText();
  return {
    tool: (id: ToolId) => t(`tools.${id}.name`),
    warn: (id: WarnId) => t(`warn.${id}`),
    hw: (h: { kind: HwKind; name: string }) => (h.name === enCatalog.hw[h.kind] ? t(`hw.${h.kind}`) : text.t(h.name)),
    /** A shape to pick for a product we don't know (KIND_LABELS); one without a translation keeps its English label. */
    kind: (k: string, fallback: string) => (k in enCatalog.kinds ? t(`kinds.${k as keyof typeof enCatalog.kinds}`) : fallback),
    /** What a fitting that isn't in the box is called (wall plugs and screws). */
    notIncluded: (kind: HwKind) => (kind === "plug" ? t("hw.plug") : t("wallScrew")),
  };
}
