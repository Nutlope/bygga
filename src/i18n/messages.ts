/*
 * Every string the interface shows, one file per area and language. English is the source: its files set the
 * keys, and each other language must have exactly the same ones (the type check below fails otherwise).
 * The generated assembly steps (src/lib/plan) and the voice clips stay English for now, and so do the areas in
 * ENGLISH_ONLY_MESSAGES (src/i18n/routing.ts): every language reuses the English file for them.
 */
import type { Locale } from "./routing";

import enBrowse from "@/messages/en/browse.json";
import enCatalog from "@/messages/en/catalog.json";
import enCommon from "@/messages/en/common.json";
import enFeedback from "@/messages/en/feedback.json";
import enGuide from "@/messages/en/guide.json";
import enHelp from "@/messages/en/help.json";
import enHome from "@/messages/en/home.json";
import enKey from "@/messages/en/key.json";
import enMeta from "@/messages/en/meta.json";
import enPrivacy from "@/messages/en/privacy.json";
import enScan from "@/messages/en/scan.json";
import enWorkshop from "@/messages/en/workshop.json";

import deBrowse from "@/messages/de/browse.json";
import deCatalog from "@/messages/de/catalog.json";
import deCommon from "@/messages/de/common.json";
import deFeedback from "@/messages/de/feedback.json";
import deGuide from "@/messages/de/guide.json";
import deHelp from "@/messages/de/help.json";
import deHome from "@/messages/de/home.json";
import deKey from "@/messages/de/key.json";
import deMeta from "@/messages/de/meta.json";
import deScan from "@/messages/de/scan.json";
import deWorkshop from "@/messages/de/workshop.json";

const en = {
  browse: enBrowse,
  catalog: enCatalog,
  common: enCommon,
  feedback: enFeedback,
  guide: enGuide,
  help: enHelp,
  home: enHome,
  key: enKey,
  meta: enMeta,
  privacy: enPrivacy,
  scan: enScan,
  workshop: enWorkshop,
};

export type Messages = typeof en;

/** Each language's strings, checked against the English keys. */
export const MESSAGES: Record<Locale, Messages> = {
  en,
  de: {
    browse: deBrowse,
    catalog: deCatalog,
    common: deCommon,
    feedback: deFeedback,
    guide: deGuide,
    help: deHelp,
    home: deHome,
    key: deKey,
    meta: deMeta,
    privacy: enPrivacy,
    scan: deScan,
    workshop: deWorkshop,
  },
};
