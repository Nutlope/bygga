import { getTranslations } from "next-intl/server";
import NextLink from "next/link";
import { Link } from "@/i18n/navigation";
import Logo from "./Logo";
import { Crew } from "./art/Figure";
import { IArrowOut } from "./art/Icons";
import { TogetherWordmark } from "./art/Together";
import { GITHUB_URL, SCAN_ENABLED } from "@/lib/site";

const CREW = [
  { name: "Hassan", handle: "nutlope" },
  { name: "Youssef", handle: "YoussefUIUX" },
];
const x = (handle: string) => `https://x.com/${handle}`;

export default async function SiteFooter() {
  const t = await getTranslations("common.footer");
  return (
    <footer className="site-foot">
      <div className="foot-card">
        <div className="foot-brand">
          <Logo size={30} />
          <p>{t("tagline")}</p>
        </div>

        <nav className="foot-cols" aria-label={t("label")}>
          <div>
            <h2>{t("build")}</h2>
            <Link href="/browse">{t("allGuides")}</Link>
            <Link href="/builds">{t("workshop")}</Link>
            {SCAN_ENABLED && <Link href="/scan">{t("scan")}</Link>}
          </div>
          <div>
            <h2>{t("project")}</h2>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              {t("source")} <IArrowOut size={14} />
            </a>
            <a href="https://togetherai.link/" target="_blank" rel="noreferrer">
              Together AI <IArrowOut size={14} />
            </a>
            {/* English only (ENGLISH_ONLY): a plain link, so the visitor keeps their language for the rest of the site */}
            <NextLink href="/privacy" hrefLang="en">
              {t("privacy")}
            </NextLink>
          </div>
        </nav>

        <div className="foot-credit">
          <Crew names="Hassan & Youssef" size={128} className="foot-crew" />
          <p className="foot-credit-text">
            {t.rich("credit", {
              a: () => (
                <a href={x(CREW[0].handle)} target="_blank" rel="noreferrer">
                  {CREW[0].name}
                </a>
              ),
              b: () => (
                <a href={x(CREW[1].handle)} target="_blank" rel="noreferrer">
                  {CREW[1].name}
                </a>
              ),
            })}
          </p>
        </div>
      </div>

      <div className="foot-base">
        <p>{t("disclaimer")}</p>
        <a className="foot-powered" href="https://togetherai.link/" target="_blank" rel="noreferrer">
          <span>{t("poweredBy")}</span>
          <TogetherWordmark height={19} className="tg-word" />
        </a>
      </div>
    </footer>
  );
}
