import type { Metadata } from "next";
import { Archivo, Inter_Tight } from "next/font/google";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import "../globals.css";

/**
 * Public site only — this layout does not wrap `/admin`, so the admin's own
 * clicking never lands in the property. Production only, so `bun dev` and
 * preview deploys stay out of it too.
 *
 * ponytail: the measurement ID is public (it ships in the page source), so it
 * lives here rather than in an env var nobody would ever change.
 */
const GA_ID = "G-4T76Z3D9XB";
const analytics = process.env.NODE_ENV === "production";

const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display-face",
  display: "swap",
});

const body = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("title"),
      template: "%s | Hercules Factory",
    },
    description: t("description"),
    applicationName: "Hercules Factory",
    authors: [{ name: "Hercules Factory" }],
    creator: "Hercules Factory",
    publisher: "Hercules Factory",
    keywords: [
      "Hercules Factory",
      "Muay Thai Cheras",
      "Muay Thai KL",
      "Muay Thai Kuala Lumpur",
      "Muay Thai Taman Connaught",
      "Muay Thai gym Cheras",
      "kids Muay Thai KL",
      "Muay Thai for beginners KL",
      "kickboxing Cheras",
      "泰拳",
      "吉隆坡泰拳",
      "蕉赖泰拳",
    ],
    alternates: {
      canonical: locale === routing.defaultLocale ? "/" : `/${locale}`,
      languages: { zh: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      title: t("ogTitle"),
      description: t("ogDescription"),
      url: locale === routing.defaultLocale ? "/" : `/${locale}`,
      siteName: "Hercules Factory",
      images: [
        {
          url: "/og-image.jpg",
          width: 1730,
          height: 909,
          alt: "Hercules Factory — Muay Thai for everyone in Cheras.",
          type: "image/jpeg",
        },
      ],
      locale: locale === "zh" ? "zh_MY" : "en_MY",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("ogTitle"),
      description: t("ogDescription"),
      images: ["/og-image.jpg"],
    },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png" }],
    },
    manifest: "/site.webmanifest",
    verification: {
      google: "2_P5uZsJdbfU6DsTIxqv9KdwW86y1czS-vUFLVEdc7Q",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  // An unknown locale is rejected in `src/i18n/request.ts`, which reads the
  // same root param.
  const { locale } = await params;

  return (
    <html
      lang={locale}
      className={`${display.variable} ${body.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {analytics ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="gtag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
