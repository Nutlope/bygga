import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SiteHeader from "@/components/SiteHeader";
import Workshop from "@/components/workshop/Workshop";
import SiteFooter from "@/components/SiteFooter";

// your own builds, kept in this browser: nothing for a search engine to index
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("workshop");
  return { title: t("meta"), robots: { index: false } };
}

export default function Page() {
  return (
    <div className="site">
      <SiteHeader />
      <main>
        <Workshop />
      </main>
      <SiteFooter />
    </div>
  );
}
