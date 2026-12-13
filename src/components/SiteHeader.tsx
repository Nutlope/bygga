import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import Logo from "./Logo";
import NavLinks from "./NavLinks";
import LocaleSwitch from "./LocaleSwitch";
import { IGithub } from "./art/Icons";
import { getStars } from "@/lib/github";
import { GITHUB_URL } from "@/lib/site";

export default async function SiteHeader() {
  const t = await getTranslations("common.github");
  return (
    <header className="site-head">
      <div className="head-left">
        <Logo />
        <NavLinks />
      </div>
      <div className="head-right">
        <LocaleSwitch />
        <Suspense fallback={<GithubLink stars={null} label={t("label")} star={t("star")} />}>
          <GithubStars />
        </Suspense>
      </div>
    </header>
  );
}

async function GithubStars() {
  const [stars, t] = await Promise.all([getStars(), getTranslations("common.github")]);
  return <GithubLink stars={stars} label={stars === null ? t("label") : t("labelStars", { count: stars })} star={t("star")} />;
}

function GithubLink({ stars, label, star }: { stars: number | null; label: string; star: string }) {
  return (
    <a className="gh" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label={label}>
      <span className="gh-main">
        <IGithub size={17} />
        <span className="gh-label">{star}</span>
      </span>
      {stars !== null && (
        <span className="gh-count">
          <svg viewBox="0 0 24 24" width={15} height={15} className="gh-star" aria-hidden="true">
            <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
          </svg>
          <span className="gh-n">{fmtStars(stars)}</span>
        </span>
      )}
    </a>
  );
}

function fmtStars(n: number) {
  if (n < 1000) return String(n);
  return (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, "") + "k";
}
