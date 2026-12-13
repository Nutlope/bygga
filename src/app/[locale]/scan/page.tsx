import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SCAN_ENABLED } from "@/lib/site";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Scanner from "@/components/scan/Scanner";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("scan.meta");
  return { title: t("title"), description: t("description") };
}

export default function Page() {
  if (!SCAN_ENABLED) notFound();
  return (
    <div className="site">
      <SiteHeader />
      <main>
        <Scanner />
      </main>
      <SiteFooter />
    </div>
  );
}
