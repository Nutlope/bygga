import { useTranslations } from "next-intl";

/** Formats a duration in minutes the visitor's way: "45 min", "1 h 20 min" in English, "1 Std. 20 Min." in German. */
export function useMinutes() {
  const t = useTranslations("common.duration");
  return (min: number) => {
    if (min < 60) return t("minutes", { m: min });
    const h = Math.floor(min / 60), r = min % 60;
    return r ? t("hoursMinutes", { h, m: r }) : t("hours", { h });
  };
}
