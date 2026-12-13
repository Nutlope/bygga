import { useFormatter } from "next-intl";

/**
 * A day the visitor did something ("12 Mar", "12. März"), on the visitor's own calendar. The time zone next-intl
 * hands the client is the server's, so a build finished late in the evening could otherwise show the next day.
 * Only for times read from the device after hydration, which the server never renders.
 */
export function useDay() {
  const format = useFormatter();
  return (at: number | Date) => format.dateTime(at instanceof Date ? at : new Date(at), { day: "numeric", month: "short", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
}
