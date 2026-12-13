"use client";

import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { listProgress } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

const LINKS = [
  { href: "/browse", label: "browse" },
  { href: "/builds", label: "workshop" },
] as const;

export default function NavLinks() {
  const t = useTranslations("common.nav");
  const path = usePathname();
  const mounted = useMounted();
  const builds = useMemo(() => (mounted ? listProgress().filter((p) => p.phase !== "cover").length : 0), [mounted]);
  return (
    <nav className="site-nav" aria-label={t("label")}>
      {LINKS.map((l) => {
        const on = path === l.href;
        return (
          <Link key={l.href} href={l.href} className={"nav-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
            {t(l.label)}
            {l.href === "/builds" && builds > 0 && <span className="nav-count">{builds}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
