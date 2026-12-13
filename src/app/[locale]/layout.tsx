import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Noto_Sans, Noto_Sans_Display } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import "../globals.css";
import "../guide.css";
import "../home.css";
import "../scan.css";
import { Analytics } from "@vercel/analytics/next";
import Offline from "@/components/Offline";
import { SITE_URL } from "@/lib/site";
import { isLocale, routing } from "@/i18n/routing";
import { localePath } from "@/i18n/meta";

const noto = Noto_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-noto",
  display: "swap",
});

const display = Noto_Sans_Display({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

/** Every language is prerendered (Cache Components needs at least one value for the root parameter). */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const locale = await rootLocale();
  const title = t("siteTitle");
  const description = t("siteDescription");
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "Bygga",
    appleWebApp: { capable: true, title: "Bygga", statusBarStyle: "default" },
    openGraph: { type: "website", siteName: "Bygga", title, description, url: isLocale(locale) ? localePath(locale, "/") : "/", locale },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#f5f4f0",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await rootLocale();
  if (!isLocale(locale)) notFound();
  const messages = await getMessages();
  return (
    <html lang={locale} className={`${noto.variable} ${display.variable}`}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        <Analytics />
        {/* Plausible, served through our own domain (see the rewrites in next.config.ts) so the CSP stays self-only */}
        <Script src="/pl/script.js" data-domain="usebygga.com" data-api="/pl/event" strategy="afterInteractive" />
        {/* it reads the path, which the prerendered shell doesn't know yet */}
        <Suspense fallback={null}>
          <Offline />
        </Suspense>
      </body>
    </html>
  );
}
