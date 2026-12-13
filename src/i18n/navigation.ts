import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware stand-ins for next/link and next/navigation: links keep the visitor's language. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
