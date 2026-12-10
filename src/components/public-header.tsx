"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { type Locale, localePath } from "@/i18n/routing";

// Rooted at the homepage, not bare fragments — the header also sits on the
// landing pages under `/[slug]`, where `#classes` would scroll to nothing.
// Localised at render: on `/en` pages they point at `/en#…`, not the Chinese
// homepage.
const LINKS = [
  { href: "/#why", key: "why" },
  { href: "/#classes", key: "classes" },
  { href: "/#pricing", key: "pricing" },
  { href: "/#gallery", key: "gallery" },
  { href: "/#reviews", key: "reviews" },
  { href: "/#faq", key: "faq" },
] as const;

/**
 * Full-width bar, edge to edge, always dark so it holds up over the dark hero
 * and the light paper below it. The content inside lines up with the page's
 * own max-w-6xl column, so the logo sits over the H1 and the CTA over the
 * photograph's right edge. It firms up from translucent to solid once the
 * hero is behind it; nothing resizes.
 */
export function PublicHeader({
  ctaHref,
  ctaText,
}: {
  ctaHref: string;
  ctaText: string;
}) {
  const t = useTranslations("Nav");
  const locale = useLocale() as Locale;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`on-dark fixed inset-x-0 top-0 z-40 border-b backdrop-blur transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-hairline bg-[color-mix(in_oklab,var(--color-paper)_94%,transparent)] shadow-pill"
          : "border-transparent bg-[color-mix(in_oklab,var(--color-paper)_55%,transparent)]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:h-[4.5rem] md:px-6 lg:px-8">
        <Link
          className="flex shrink-0 items-center gap-2.5"
          href={localePath(locale)}
        >
          <Image
            alt="Hercules Factory logo"
            className="size-9 rounded-full md:size-10"
            height={40}
            preload
            src="/logo.png"
            width={40}
          />
          {/* Wordmark drops out under 430px so the bar never wraps. */}
          <span className="hidden font-display text-xs font-black uppercase tracking-[0.14em] min-[430px]:inline sm:text-sm">
            Hercules Factory
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-ink-dim md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              className="whitespace-nowrap transition-colors hover:text-ink"
              href={localePath(locale, link.href)}
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <LocaleSwitcher />
          <a
            className="cta cta-sm"
            href={ctaHref}
            rel="noreferrer"
            target="_blank"
          >
            {ctaText}
          </a>
        </div>
      </div>
    </header>
  );
}
