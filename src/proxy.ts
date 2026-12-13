import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { ENGLISH_ONLY, routing } from "./i18n/routing";

/** Picks the visitor's language (address, then cookie, then Accept-Language) and serves English without a prefix. */
const intl = createMiddleware(routing);

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // English only pages are served as they are: no redirect to /de/..., and the visitor's language cookie stays
  if ((ENGLISH_ONLY as readonly string[]).includes(pathname)) return NextResponse.rewrite(new URL(`/${routing.defaultLocale}${pathname}${search}`, req.url));
  for (const locale of routing.locales) {
    if (locale === routing.defaultLocale) continue;
    const rest = pathname.slice(locale.length + 1);
    if (pathname.startsWith(`/${locale}/`) && (ENGLISH_ONLY as readonly string[]).includes(rest)) return NextResponse.redirect(new URL(rest + search, req.url));
  }
  return intl(req);
}

export const config = {
  // pages only: not the API, Next's own files, the voice clips, the proxied analytics or anything with an extension
  matcher: ["/((?!api|_next|_vercel|voice|pl|dev/og/list|.*\\..*).*)"],
};
