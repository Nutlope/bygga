import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Figure } from "@/components/art/Figure";
import { HeroSearch } from "@/components/home/HomeClient";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common.notFound");
  return { title: t("meta"), robots: { index: false } };
}

export default async function NotFound() {
  const t = await getTranslations("common.notFound");
  return (
    <div className="site">
      <SiteHeader />
      <main className="lost">
        <Figure pose="think" bubble="?" size={120} />
        <h1>{t("title")}</h1>
        <p className="lead">{t("lead")}</p>
        <div className="lost-search">
          <HeroSearch />
        </div>
        <Link href="/browse" className="sec-link">
          {t("all")}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
