import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { GITHUB_URL } from "@/lib/site";
import { localePath } from "@/i18n/meta";
import { routing } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy");
  // English only (ENGLISH_ONLY): one address, no other language versions
  return { title: t("meta"), description: t("description"), alternates: { canonical: localePath(routing.defaultLocale, "/privacy") } };
}

function link(href: string) {
  return function ExternalLink(c: ReactNode) {
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {c}
      </a>
    );
  };
}
const b = (c: ReactNode) => <b>{c}</b>;

export default async function Privacy() {
  const t = await getTranslations("privacy");
  return (
    <div className="site">
      <SiteHeader />
      <main className="legal">
        <h1>{t("title")}</h1>
        <p className="lead">{t("lead")}</p>

        <h2>{t("device.title")}</h2>
        <ul>
          <li>{t("device.progress")}</li>
          <li>{t("device.key")}</li>
          <li>{t("device.offline")}</li>
        </ul>
        <p>{t("device.clear")}</p>

        <h2>{t("server.title")}</h2>
        <ul>
          <li>{t("server.search")}</li>
          <li>{t("server.photos")}</li>
          <li>{t("server.voice")}</li>
          <li>{t("server.mic")}</li>
          <li>{t("server.feedback")}</li>
          <li>{t("server.ip")}</li>
        </ul>

        <h2>{t("others.title")}</h2>
        <ul>
          <li>{t.rich("others.together", { b, a: link("https://www.together.ai/privacy") })}</li>
          <li>{t.rich("others.vercel", { b, a: link("https://vercel.com/docs/analytics/privacy-policy") })}</li>
          <li>{t.rich("others.plausible", { b, a: link("https://plausible.io/data-policy") })}</li>
          <li>{t.rich("others.upstash", { b, a: link("https://upstash.com/trust/privacy.pdf") })}</li>
        </ul>

        <h2>{t("terms.title")}</h2>
        <ul>
          <li>{t("terms.free")}</li>
          <li>{t("terms.risk")}</li>
          <li>{t("terms.ikea")}</li>
        </ul>

        <h2>{t("questions.title")}</h2>
        <p>{t.rich("questions.text", { a: link(`${GITHUB_URL}/issues`) })}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
