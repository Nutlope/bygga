import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import GuideApp from "@/components/guide/GuideApp";
import { catalogSpec } from "@/lib/catalog";
import { alternates, localePath } from "@/i18n/meta";
import { localVariant, productTitle } from "@/i18n/products";
import { textsFor } from "@/i18n/planText";
import { PlanTextProvider } from "@/components/guide/planText";
import { isLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [t, locale] = await Promise.all([getTranslations("guide.meta"), getLocale()]);
  if (slug.startsWith("scan-")) return { title: t("scanned"), robots: { index: false } };
  const s = catalogSpec(decodeURIComponent(slug));
  const name = s ? productTitle(locale, s.name, localVariant(locale, s.slug, s.variant)) : decodeURIComponent(slug).replace(/-/g, " ").toUpperCase();
  const title = t("title", { name });
  const description = s
    ? t("description", { name, minutes: s.minutes, two: s.people === 2 ? "yes" : "no" })
    : t("descriptionDraft", { name });
  // a guide that is the same product as another one goes by that one's address
  const url = `/build/${s?.slug ?? slug}`;
  return {
    title,
    description,
    alternates: alternates(locale, url),
    openGraph: { type: "article", siteName: "Bygga", title, description, url: localePath(locale, url), locale },
    twitter: { card: "summary_large_image", title, description },
    // drafts for names we don't know shouldn't fill search results
    robots: s ? undefined : { index: false },
  };
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<div className="guide shell" />}>
      <Inner {...props} />
    </Suspense>
  );
}

async function Inner({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : undefined;
  const step = typeof sp.step === "string" ? Number(sp.step) : undefined;
  const kind = typeof sp.kind === "string" ? sp.kind : undefined;
  const locale = await getLocale();
  const texts = await textsFor(isLocale(locale) ? locale : routing.defaultLocale, decodeURIComponent(slug));
  return (
    <PlanTextProvider texts={texts}>
      <GuideApp slug={decodeURIComponent(slug)} query={q} kind={kind} step={step && step > 0 ? Math.floor(step) : undefined} />
    </PlanTextProvider>
  );
}
