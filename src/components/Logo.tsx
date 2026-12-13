import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const HEX = "M16 6.2 L24.5 11.1 L24.5 20.9 L16 25.8 L7.5 20.9 L7.5 11.1 Z";

/** The mark: an Allen bolt head seen from above. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={"mark " + (className ?? "")} aria-hidden="true">
      <circle cx="16" cy="16" r="15.5" fill="var(--ink)" />
      <path d="M6.2 11.4 A11 11 0 0 1 13 5.6" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.6" strokeLinecap="round" />
      <g className="mark-socket">
        <path d={HEX} fill="var(--accent)" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M16 11.2 L20.2 13.6 L20.2 18.4 L16 20.8 L11.8 18.4 L11.8 13.6 Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={"wordmark " + (className ?? "")}>bygga</span>;
}

export default function Logo({ href = "/", compact, size = 26 }: { href?: string; compact?: boolean; size?: number }) {
  const t = useTranslations("common");
  return (
    <Link href={href} className="logo" aria-label={t("home")}>
      <LogoMark size={size} />
      {!compact && <Wordmark />}
    </Link>
  );
}
