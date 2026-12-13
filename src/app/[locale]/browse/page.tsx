import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Catalog } from "@/components/home/Sections";
import { PRODUCT_COUNT } from "@/lib/search";
import { PRODUCTS } from "@/lib/catalog";
import { alternates } from "@/i18n/meta";
import { isLocale, routing } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations("browse"), rootLocale()]);
  return { title: t("meta"), alternates: alternates(isLocale(locale) ? locale : routing.defaultLocale, "/browse") };
}

export default async function Page() {
  const t = await getTranslations("browse");
  return (
    <div className="site">
      <SiteHeader />
      <main className="browse">
        <header className="page-head">
          <h1>{t("title")}</h1>
          <p className="lead">{t("lead", { products: PRODUCT_COUNT, sizes: PRODUCTS.length })}</p>
        </header>
        <Catalog search />
      </main>
      <SiteFooter />
    </div>
  );
}
