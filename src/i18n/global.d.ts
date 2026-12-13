import type { Messages } from "./messages";
import type { Locale } from "./routing";

// typed keys for useTranslations and getTranslations: a key that isn't in the English files fails the type check
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
