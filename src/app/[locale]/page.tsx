import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HeroStage from "@/components/home/HeroStage";
import { HeroSearch } from "@/components/home/HomeClient";
import Resume from "@/components/home/Resume";
import { Catalog } from "@/components/home/Sections";
import Compare from "@/components/home/Compare";
import { Figure } from "@/components/art/Figure";
import { ToolArt } from "@/components/art/Tools";
import { HwArt } from "@/components/art/Hardware";
import { IArrowOut, IArrowRight, IScan } from "@/components/art/Icons";
import { TogetherMark } from "@/components/art/Together";
import { PRODUCT_COUNT } from "@/lib/search";
import { SCAN_ENABLED } from "@/lib/site";
import { alternates } from "@/i18n/meta";
import { isLocale, routing } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  return { alternates: alternates(isLocale(locale) ? locale : routing.defaultLocale, "/") };
}

const QUICK = [
  { slug: "kallax-2x2", label: "KALLAX" },
  { slug: "bissa-shoe-cabinet-2-compartments", label: "BISSA" },
  { slug: "malm-3-drawers", label: "MALM" },
  { slug: "poang-armchair", label: "POÄNG" },
  { slug: "billy-80x202", label: "BILLY" },
];

export default async function Home() {
  const t = await getTranslations("home.page");
  return (
    <div className="site">
      <SiteHeader />

      <section className="hero">
        <div className="hero-copy">
          <a className="tg-pill" href="https://togetherai.link/" target="_blank" rel="noreferrer">
            <span className="tg-badge">
              <TogetherMark size={16} />
            </span>
            <span className="tg-text">{t.rich("poweredBy", { b: (c) => <b>{c}</b> })}</span>
            <IArrowOut size={14} className="tg-go" />
          </a>
          <h1>{t.rich("title", { br: () => <br /> })}</h1>
          <p className="lead">{t("lead")}</p>
          <HeroSearch />
          <div className="quick">
            <span>{t("try")}</span>
            {QUICK.map((q) => (
              <Link key={q.slug} href={`/build/${q.slug}`} className="chip">
                {q.label}
              </Link>
            ))}
          </div>
          <Resume />
          {SCAN_ENABLED && (
            <Link href="/scan" className="scan-link">
              <IScan size={17} />
              <span>{t.rich("scan", { u: (c) => <u>{c}</u> })}</span>
            </Link>
          )}
        </div>
        <HeroStage />
      </section>

      <section className="how" id="how">
        <h2 className="sec-title">{t("howTitle")}</h2>
        <ol className="how-steps">
          <li>
            <span className="how-n">1</span>
            <div className="how-art">
              <svg viewBox="0 0 220 150" width="220" height="150" aria-hidden="true">
                <path d="M30 60 L110 84 L190 60 L190 128 L110 150 L30 128 Z" fill="#fff" stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M110 84 V150" stroke="var(--ink)" strokeWidth="2.2" />
                <path d="M30 60 L110 38 L190 60" fill="#f2f0eb" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                <g transform="translate(122 98) skewY(-15)">
                  <rect x="0" y="0" width="56" height="26" rx="3" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
                  <text x="28" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--ink)" fontFamily="var(--font)">
                    KALLAX
                  </text>
                </g>
              </svg>
              <span className="how-fig">
                <Figure pose="point" size={84} />
              </span>
            </div>
            <h3>{t("how1Title")}</h3>
            <p>{t("how1Text")}</p>
          </li>
          <li>
            <span className="how-n">2</span>
            <div className="how-art tools">
              <span style={{ transform: "rotate(-10deg)" }}>
                <ToolArt id="screwdriver" size={82} />
              </span>
              <span style={{ transform: "translateY(-10px)" }}>
                <ToolArt id="hammer" size={88} />
              </span>
              <span style={{ transform: "rotate(8deg)" }}>
                <ToolArt id="allen" size={72} />
              </span>
              <span className="how-hw">
                <HwArt kind="dowel" len={30} dia={8} fit={44} />
                <b>8&times;</b>
              </span>
            </div>
            <h3>{t("how2Title")}</h3>
            <p>{t("how2Text")}</p>
          </li>
          <li>
            <span className="how-n">3</span>
            <div className="how-art step">
              <svg viewBox="0 0 200 140" width="200" height="140" aria-hidden="true">
                <path d="M30 96 L120 120 L176 96 L86 72 Z" fill="#fff" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M30 96 V104 L120 128 V120 M120 128 L176 104 V96" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                <g className="how-drop">
                  <path d="M92 18 L104 22 L104 82 L92 78 Z" fill="var(--accent-soft)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d="M104 22 L150 8 L150 68 L104 82" fill="#fff" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d="M92 18 L138 4 L150 8" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
                </g>
                <path d="M70 26 v26 h-7 l11 13 l11 -13 h-7 v-26 z" fill="var(--ink)" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </div>
            <h3>{t("how3Title")}</h3>
            <p>{t("how3Text")}</p>
          </li>
        </ol>
      </section>

      <section className="popular" id="popular">
        <div className="sec-head">
          <h2 className="sec-title">{t("popular")}</h2>
          <Link href="/browse" className="sec-link">
            {t("allProducts", { count: PRODUCT_COUNT })} <IArrowRight size={15} />
          </Link>
        </div>
        <Catalog limit={9} />
      </section>

      <Compare />

      <SiteFooter />
    </div>
  );
}
