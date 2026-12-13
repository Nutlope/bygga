import { useTranslations } from "next-intl";

type DurationKey = "minutes" | "hours" | "hoursMinutes";

/** Formats a duration in minutes with the strings in common.duration: "1 h 20 min" in English, "1 Std. 20 Min." in German. */
export function formatMinutes(t: (key: DurationKey, values: { h?: number; m?: number }) => string, min: number) {
  if (min < 60) return t("minutes", { m: min });
  const h = Math.floor(min / 60), r = min % 60;
  return r ? t("hoursMinutes", { h, m: r }) : t("hours", { h });
}

/** The visitor's way of writing a duration in minutes. */
export function useMinutes() {
  const t = useTranslations("common.duration");
  return (min: number) => formatMinutes((key, values) => t(key, values), min);
}
