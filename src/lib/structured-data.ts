import { type Locale, routing } from "@/i18n/routing";
import type { LandingPage } from "@/lib/landing-pages";
import type { LandingData } from "@/server/services/queries";

/**
 * The Google Business Profile, by its permanent Maps CID (place
 * 0x31cc3548a91fbd01:0x94754fdf00884ff8, kgmid /g/11vzp4b0lw). The CMS's
 * review link is a `share.google` short URL that bounces through a Google
 * search page, which is fine for a "leave a review" button but is not an
 * identity a crawler can resolve — `sameAs` gets the stable form instead.
 */
const GOOGLE_BUSINESS_PROFILE_URL =
  "https://maps.google.com/?cid=10697544309093715960";

/**
 * The landing page's JSON-LD `@graph`.
 *
 * No `review` / `aggregateRating` node: Google ignores review markup a business
 * publishes about itself, so the stars have to come from the Google Business
 * Profile. The `sameAs` link to that profile is what actually connects the two.
 */
export function landingJsonLd({
  data,
  locale,
  siteUrl,
  title,
  description,
}: {
  data: LandingData;
  locale: Locale;
  siteUrl: string;
  title: string;
  description: string;
}) {
  const { content, classes, pricing, faq, gallery, social } = data;
  const pageUrl =
    locale === routing.defaultLocale ? siteUrl : `${siteUrl}/${locale}`;
  const gymId = `${siteUrl}/#gym`;
  const websiteId = `${siteUrl}/#website`;
  const inLanguage = locale === "zh" ? "zh-Hans" : "en-MY";

  const prices = pricing.map((plan) => plan.priceCents).filter(Boolean);
  const images = [content?.heroImageUrl, ...gallery.map((i) => i.imageUrl)]
    .filter((url): url is string => Boolean(url))
    .slice(0, 6);

  const gym = {
    "@type": ["ExerciseGym", "SportsActivityLocation"],
    "@id": gymId,
    name: "Hercules Factory",
    description,
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    ...(images.length ? { image: images } : {}),
    ...(content?.whatsappPhone
      ? { telephone: `+${content.whatsappPhone.replace(/\D/g, "")}` }
      : {}),
    // ponytail: hardcoded rather than parsed out of the CMS's one free-text
    // address line. Local search wants locality / postcode / region as separate
    // fields, the gym does not move, and splitting prose on commas would break
    // the first time someone retypes the line.
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jalan Cerdas, Taman Connaught",
      addressLocality: "Cheras",
      addressRegion: "Kuala Lumpur",
      postalCode: "56000",
      addressCountry: "MY",
    },
    // The Business Profile's pin, so the entity and the map listing line up.
    geo: {
      "@type": "GeoCoordinates",
      latitude: 3.0813408,
      longitude: 101.7367456,
    },
    // Mat time. Sunday is the kids class, 1–2pm as published in the site's own
    // "training hours" FAQ (CMS). PT is by appointment, so it has no hours.
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Thursday", "Friday"],
        opens: "19:00",
        closes: "22:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "13:00",
        closes: "14:00",
      },
    ],
    areaServed: [
      "Cheras",
      "Taman Connaught",
      "Kuala Lumpur",
      "Balakong",
      "Bandar Sungai Long",
      "Kajang",
      "Seri Kembangan",
    ].map((name) => ({ "@type": "Place", name })),
    // The embed URL is an iframe source; strip the flag to get the human map.
    ...(content?.mapEmbedUrl
      ? { hasMap: content.mapEmbedUrl.replace(/[&?]output=embed$/, "") }
      : {}),
    // Profiles only. A wa.me chat link is not an identity for the entity, and
    // listing it dilutes the ones that are (Instagram, the Business Profile).
    // New profiles (Facebook, TikTok) go in through the CMS social links.
    sameAs: [
      ...social.map((link) => link.url).filter((url) => !url.includes("wa.me")),
      GOOGLE_BUSINESS_PROFILE_URL,
    ],
    currenciesAccepted: "MYR",
    ...(prices.length
      ? {
          priceRange: `RM${Math.min(...prices) / 100}–RM${
            Math.max(...prices) / 100
          }`,
        }
      : {}),
    ...(pricing.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: content?.pricingTitle ?? "Pricing",
            itemListElement: pricing.map((plan) => ({
              "@type": "Offer",
              name: plan.name,
              price: (plan.priceCents / 100).toFixed(2),
              priceCurrency: "MYR",
              url: pageUrl,
              availability: "https://schema.org/InStock",
              ...(plan.unit
                ? {
                    priceSpecification: {
                      "@type": "UnitPriceSpecification",
                      price: (plan.priceCents / 100).toFixed(2),
                      priceCurrency: "MYR",
                      unitText: plan.unit,
                    },
                  }
                : {}),
            })),
          },
        }
      : {}),
    ...(classes.length
      ? {
          makesOffer: classes.map((offering) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: offering.name,
              description: offering.description,
              serviceType: "Muay Thai class",
              provider: { "@id": gymId },
            },
          })),
        }
      : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      gym,
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: "Hercules Factory",
        publisher: { "@id": gymId },
        inLanguage,
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}/#webpage`,
        url: pageUrl,
        name: title,
        description,
        isPartOf: { "@id": websiteId },
        about: { "@id": gymId },
        ...(images[0] ? { primaryImageOfPage: images[0] } : {}),
        inLanguage,
      },
      ...(faq.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}/#faq`,
              isPartOf: { "@id": websiteId },
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };
}

/** `</script>` inside CMS copy would close the tag early. */
export const jsonLdScript = (graph: unknown) =>
  JSON.stringify(graph).replace(/</g, "\\u003c");

/**
 * JSON-LD for one of the search-landing pages in `landing-pages.ts`.
 *
 * Deliberately thinner than the homepage graph: the gym itself is described
 * once, on the homepage, and these pages point at that `@id` instead of
 * restating it. Repeating the whole `ExerciseGym` node on five URLs is how you
 * end up with five competing entities for one business.
 */
export function landingPageJsonLd({
  page,
  locale,
  siteUrl,
}: {
  page: LandingPage;
  locale: Locale;
  siteUrl: string;
}) {
  const home =
    locale === routing.defaultLocale ? siteUrl : `${siteUrl}/${locale}`;
  const pageUrl = `${home}/${page.slug}`;
  const inLanguage = locale === "zh" ? "zh-Hans" : "en-MY";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: page.title,
        description: page.description,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#gym` },
        inLanguage,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Hercules Factory",
            item: home,
          },
          { "@type": "ListItem", position: 2, name: page.breadcrumb },
        ],
      },
      ...(page.faq.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}#faq`,
              isPartOf: { "@id": `${pageUrl}#webpage` },
              mainEntity: page.faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };
}
