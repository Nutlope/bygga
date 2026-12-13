"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Figure } from "@/components/art/Figure";

/** Something broke while drawing a page: say so plainly and offer a way out. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common.error");
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="lost">
      <Figure pose="think" bubble="!" size={120} />
      <h1>{t("title")}</h1>
      <p className="lead">{t("lead")}</p>
      <div className="lost-actions">
        <button className="btn primary" onClick={reset}>
          {t("retry")}
        </button>
        <Link href="/" className="btn ghost">
          {t("back")}
        </Link>
      </div>
    </main>
  );
}
