import { defineRouting } from "next-intl/routing";

/**
 * Chinese is the default and unprefixed (`/`); English lives at `/en`.
 * `localeDetection: false` means every visitor lands on Chinese first,
 * whatever their browser language or a cookie from an earlier visit says.
 * Listed zh-first so the switcher reads 中文 | EN.
 */
export const routing = defineRouting({
  locales: ["zh", "en"],
  defaultLocale: "zh",
  localePrefix: "as-needed",
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
