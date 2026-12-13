import { notFound } from "next/navigation";

// it never renders, so there is nothing to check for an instant navigation
export const instant = false;

/** Any address no page answers, in any language: the localized not-found page. */
export default function CatchAll() {
  notFound();
}
