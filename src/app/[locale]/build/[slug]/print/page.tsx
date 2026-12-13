import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { catalogSpec } from "@/lib/catalog";
import PrintGuide from "@/components/guide/PrintGuide";
import { localePath } from "@/i18n/meta";
import { textsFor } from "@/i18n/planText";
import { PlanTextProvider } from "@/components/guide/planText";
import { isLocale, routing } from "@/i18n/routing";
import { localVariant, productTitle } from "@/i18n/products";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = catalogSpec(decodeURIComponent((await params).slug));
  const slug = decodeURIComponent((await params).slug);
  const [t, locale] = await Promise.all([getTranslations("guide.meta"), getLocale()]);
  return {
    title: t("print", { name: s ? productTitle(locale, s.name, localVariant(locale, s.slug, s.variant)) : t("printFallback") }),
    robots: { index: false },
    alternates: { canonical: localePath(locale, `/build/${slug}`) },
  };
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="print-doc" />}>
      <Inner params={params} />
    </Suspense>
  );
}

async function Inner({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();
  return (
    <PlanTextProvider texts={await textsFor(isLocale(locale) ? locale : routing.defaultLocale, decodeURIComponent(slug))}>
      <PrintGuide slug={decodeURIComponent(slug)} />
    </PlanTextProvider>
  );
}
