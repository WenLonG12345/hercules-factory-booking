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

/**
 * The public URL of `path` in `locale`: `/pricing` stays `/pricing` for
 * Chinese and becomes `/en/pricing` for English. Built by hand rather than
 * with next-intl's `Link locale=…`, which prefixes the default locale too
 * (`/zh/…`) so it can set a cookie — a 308 hop on every switch, and a URL
 * we never want crawled. `localeDetection: false` ignores that cookie anyway.
 */
export function localePath(locale: Locale, path = "/") {
  if (locale === routing.defaultLocale) return path;
  if (path === "/") return `/${locale}`;
  // `/#faq` → `/en#faq`, not `/en/#faq`.
  return path.startsWith("/#")
    ? `/${locale}${path.slice(1)}`
    : `/${locale}${path}`;
}
