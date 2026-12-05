import Image, { getImageProps } from "next/image";
import { getTranslations } from "next-intl/server";
import { FaInstagram } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FaqAccordion } from "@/components/faq-accordion";
import { PhotoProvider, ZoomImage } from "@/components/photo-viewer";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Reveal } from "@/components/reveal";
import { SiteFab } from "@/components/site-fab";
import { WhyIcon } from "@/components/why-icon";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { GOOGLE_REVIEWS_URL } from "@/lib/demo-data";
import { siteUrl } from "@/lib/site";
import { jsonLdScript, landingJsonLd } from "@/lib/structured-data";
import { whatsappLink } from "@/lib/utils";
import { getLandingData } from "@/server/services/queries";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("Home");
  const meta = await getTranslations("Metadata");
  const data = await getLandingData(locale);
  const {
    content,
    why,
    classes,
    pricing,
    faq,
    gallery,
    promo,
    reviews,
    google,
    social,
  } = data;

  // The one flagged row runs as the band below the ledger; the rest are rows.
  const trial = pricing.find((plan) => plan.highlight);
  const plans = pricing.filter((plan) => !plan.highlight);

  // Trial copy: line one of the CMS features is the tagline under the name,
  // every line after it prints as a note under the price.
  const [trialTagline, ...trialNotes] = (trial?.features ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // The CMS keeps social links as free rows; Instagram is the one the gym
  // actually posts to, so it gets surfaced beyond the footer list.
  const instagram = social.find((link) => link.url.includes("instagram"));
  const instagramHandle = instagram
    ? `@${new URL(instagram.url).pathname.replaceAll("/", "")}`
    : null;

  // Only Google's live figure is printed as a number. Averaging the hand-picked
  // CMS rows would always say 5.0, which reads as a rating but is a selection.
  const ratingValue = google?.rating ?? 0;

  const wa = (message?: string | null) =>
    whatsappLink(
      content?.whatsappPhone ?? "",
      message || content?.whatsappMessage || "Hi Hercules Factory!",
    );

  // Cents in the column, ringgit on the page. Whole prices print without the
  // trailing ".00" — RM220, not RM220.00.
  const price = (cents: number) =>
    `RM${(cents / 100).toLocaleString("en-MY", { maximumFractionDigits: 2 })}`;

  const featureLines = (features?: string | null) =>
    (features ?? "").split("\n").filter((line) => line.trim());

  const heroSrc = (src?: string | null) =>
    src
      ? getImageProps({
          alt: "",
          fill: true,
          sizes: "100vw",
          quality: 75,
          fetchPriority: "high",
          loading: "eager",
          src,
        }).props
      : undefined;
  const desktopProps = heroSrc(content?.heroImageUrl);
  const mobileProps = heroSrc(content?.heroImageMobileUrl);
  const heroDesktop = desktopProps?.srcSet;
  const heroMobile = mobileProps?.srcSet;
  // The <img> itself is the desktop crop when there is one, else the mobile.
  const heroImg = desktopProps ?? mobileProps;

  const graph = landingJsonLd({
    data,
    locale,
    siteUrl,
    title: meta("title"),
    description: meta("description"),
  });

  return (
    <>
      {/* JSON-LD has no React equivalent — a script tag is the only carrier. */}
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: serialized JSON-LD, escaped by `jsonLdScript`
        dangerouslySetInnerHTML={{ __html: jsonLdScript(graph) }}
        type="application/ld+json"
      />
      <PublicHeader
        ctaHref={wa()}
        ctaText={content?.primaryCtaText ?? "BOOK A CLASS"}
      />

      <main>
        {/* 1 — Hero */}
        <section className="on-dark grain relative flex min-h-[92svh] items-end overflow-hidden bg-paper">
          {heroDesktop || heroMobile ? (
            // Art direction needs two sources behind a media query, which
            // <Image> cannot express, so <picture> carries srcSets built by
            // `getImageProps`. Both still go through the image optimizer: the
            // raw R2 upload was a 1.5MB PNG on phones, the slowest thing on
            // the page and the LCP element.
            <picture>
              {heroMobile ? (
                <source media="(max-width: 767px)" srcSet={heroMobile} />
              ) : null}
              <img
                {...heroImg}
                alt=""
                className="ken-burns absolute inset-0 size-full object-cover"
              />
            </picture>
          ) : null}
          <div className="absolute inset-0 bg-linear-to-t from-paper via-paper/70 to-paper/30" />

          <Reveal className="relative mx-auto w-full max-w-6xl px-4 pb-16 md:px-8 md:pb-24">
            {/* Hard-edged slab, not a pill — the CTA below is the page's only
                pill, and the scrim keeps it legible over any hero photograph.
                The right pad subtracts the trailing letter-space so the box
                reads optically centred. */}
            <p
              className="inline-flex border-2 border-accent-2 bg-scrim py-1.5 ps-3 pe-[calc(0.75rem-0.24em)] font-black text-accent-2 text-xs uppercase tracking-[0.24em]"
              data-reveal
            >
              {content?.heroKicker ?? "HERCULES FACTORY"}
            </p>
            <h1
              className="display mt-4 text-3xl tracking-wide"
              data-reveal
              style={{ "--i": 1 } as React.CSSProperties}
            >
              {content?.heroHeadline ?? "Muay Thai for everyone in Cheras"}
            </h1>
            <p
              className="mt-6 max-w-xl text-(length:--text-lead) leading-relaxed text-ink-dim"
              data-reveal
              style={{ "--i": 2 } as React.CSSProperties}
            >
              {content?.heroSubtitle ?? "Beginners. Fitness. Fighters."}
            </p>
            <div
              className="mt-10"
              data-reveal
              style={{ "--i": 3 } as React.CSSProperties}
            >
              <a className="cta" href={wa()} rel="noreferrer" target="_blank">
                {content?.primaryCtaText ?? "BOOK A CLASS"}
              </a>
            </div>
          </Reveal>
        </section>

        {/* 2 — Why. A typographic list, not a card grid: the heading holds
            the left column (sticky on wide screens), the reasons run as ruled
            rows two-up beside it, icon inline with the title. No ordinals —
            the reasons are not a sequence. */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.5fr)] lg:gap-16">
          <h2
            className="display section-head self-start text-(length:--text-h2) leading-[0.95] lg:sticky lg:top-28"
            id="why"
          >
            {content?.whyTitle ?? "Why Hercules Factory"}
          </h2>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {why.map((item) => (
              <li
                key={item.id}
                className="flex gap-4 border-ink border-t-2 py-6"
              >
                {/* The uploaded CMS icon when there is one, otherwise the Game
                    Icons mark keyed off the row's emoji. */}
                <span aria-hidden className="shrink-0 pt-0.5">
                  {item.iconUrl ? (
                    <Image
                      alt=""
                      className="size-9 object-contain"
                      height={36}
                      src={item.iconUrl}
                      width={36}
                    />
                  ) : (
                    <WhyIcon
                      className="size-9 text-accent"
                      emoji={item.emoji}
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <h3 className="display text-xl leading-tight md:text-2xl">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="mt-2 text-(length:--text-body) leading-7 text-ink-dim">
                      {item.description}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 3 — Classes */}
        <div className="bg-paper-3">
          <section className="mx-auto max-w-6xl px-4 py-24 md:px-8">
            <h2 className="display text-(length:--text-h2)" id="classes">
              {content?.classesTitle ?? "Classes"}
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {classes.map((offering) => (
                <article
                  key={offering.id}
                  className="lift flex flex-col overflow-hidden rounded-2xl border border-hairline bg-paper-2"
                >
                  {offering.imageUrl ? (
                    <div className="relative aspect-4/5 w-full">
                      <Image
                        alt={offering.name}
                        className="object-cover"
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        src={offering.imageUrl}
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="display text-(length:--text-h3)">
                      {offering.name}
                    </h3>
                    <p className="mt-3 flex-1 text-ink-dim">
                      {offering.description}
                    </p>
                    <a
                      className="cta cta-sm cta-quiet mt-6"
                      href={wa(offering.whatsappMessage)}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t("enquire")}
                    </a>
                  </div>
                </article>
              ))}
            </div>
            {/* Contextual links into the two guides people ask about most.
                The footer links alone carry almost no weight; a link from the
                section that names the class tells Google what the page is. */}
            <p className="mt-10 text-(length:--text-body) text-ink-dim">
              {t.rich("classGuides", {
                beginners: (chunks) => (
                  <Link
                    className="font-semibold text-ink underline underline-offset-4"
                    href="/muay-thai-for-beginners-kl"
                  >
                    {chunks}
                  </Link>
                ),
                kids: (chunks) => (
                  <Link
                    className="font-semibold text-ink underline underline-offset-4"
                    href="/kids-muay-thai-kl"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </section>
        </div>

        {/* 3.5 — Pricing. The trial leads: it is the cheapest way in and the
            page's main conversion, so it sits first as an accent plate rather
            than after three dearer plans. The rest follow as a ruled rate
            card — hairline rows, name and features left, figure right.
            The trial's CMS feature lines split in two: the first is the
            tagline under the name, the rest print as notes under it. */}
        {plans.length || trial ? (
          <section className="mx-auto max-w-6xl px-4 py-20 md:px-8 md:py-28">
            <h2
              className="display section-head text-(length:--text-h2)"
              id="pricing"
            >
              {content?.pricingTitle ?? "Pricing"}
            </h2>

            {trial ? (
              <div
                className="grain relative mt-12 grid gap-6 overflow-hidden bg-accent p-6 text-accent-ink md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-10 md:p-10"
                id="trial"
              >
                <div className="relative min-w-0">
                  <p className="font-black text-xs uppercase tracking-[0.2em] opacity-85">
                    {t("trialPriceLabel")}
                  </p>
                  <h3 className="display mt-2 text-(length:--text-h3) leading-tight">
                    {trial.name}
                  </h3>
                  {trialTagline ? (
                    <p className="mt-3 text-(length:--text-lead) opacity-90">
                      {trialTagline}
                    </p>
                  ) : null}
                  {trialNotes.length ? (
                    <ul className="mt-2 grid gap-1 opacity-90">
                      {trialNotes.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <div className="relative md:text-end">
                  <p className="display text-(length:--text-price) leading-none tabular-nums">
                    {price(trial.priceCents)}
                  </p>
                  <a
                    className="cta cta-invert mt-6"
                    href={wa(trial.whatsappMessage)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {t("trialCta", { price: price(trial.priceCents) })}
                  </a>
                </div>
              </div>
            ) : null}

            <ul className="mt-10 border-ink border-t-2">
              {plans.map((plan) => (
                <li
                  key={plan.id}
                  className="grid gap-x-10 gap-y-4 border-hairline border-b py-8 sm:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div className="min-w-0">
                    <h3 className="display text-(length:--text-h3) leading-tight">
                      {plan.name}
                    </h3>
                    <ul className="mt-3 grid gap-1.5 text-(length:--text-body) text-ink-dim">
                      {featureLines(plan.features).map((line) => (
                        <li
                          key={line}
                          className="before:me-2 before:font-black before:text-accent before:content-['—']"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="sm:text-end">
                    <p className="display flex items-baseline gap-1.5 text-(length:--text-h2) tabular-nums sm:justify-end">
                      {price(plan.priceCents)}
                      {plan.unit ? (
                        <span className="font-normal text-(length:--text-body) text-ink-dim normal-case tracking-normal">
                          / {plan.unit}
                        </span>
                      ) : null}
                    </p>
                    <a
                      className="mt-3 inline-block whitespace-nowrap font-black text-accent text-sm uppercase tracking-[0.14em] underline underline-offset-4"
                      href={wa(plan.whatsappMessage)}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t("enquire")}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* 3.7 — Promotion: one 9:16 poster at a time, straight to WhatsApp.
            Dark band so the offer is the loudest beat between the two light
            card grids around it. */}
        {promo ? (
          <div className="on-dark grain relative overflow-hidden bg-paper">
            <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 md:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)] md:gap-16 md:px-8">
              <div className="promo-frame mx-auto w-full max-w-80 md:mx-0">
                <PhotoProvider maskOpacity={0.9}>
                  <ZoomImage
                    alt={promo.title}
                    className="promo-poster lift cursor-zoom-in"
                    height={1600}
                    sizes="(min-width: 768px) 340px, 80vw"
                    src={promo.imageUrl}
                    width={900}
                  />
                </PhotoProvider>
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-[0.32em] text-accent-2">
                  {content?.promotionsTitle ?? "Promotions"}
                </p>
                <h2
                  className="display mt-4 text-(length:--text-h2) leading-[0.92]"
                  id="promotions"
                >
                  {promo.title}
                </h2>
                <div className="mt-10">
                  <a
                    className="cta"
                    href={wa(promo.whatsappMessage)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {t("promoCta")}
                  </a>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        {/* 4 — Gallery */}
        <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 md:px-8 md:pt-20">
          <h2 className="display text-(length:--text-h2)" id="gallery">
            {content?.galleryTitle ?? "Gallery"}
          </h2>
          <p className="mt-4 max-w-xl text-(length:--text-lead) text-ink-dim">
            {t("galleryBlurb")}
          </p>
          {/* Every cell is a square of either one or two units, so the rows
              are flush at every breakpoint — the old grid gave each tile its
              own aspect ratio by index, which left each row as tall as
              whichever ratio happened to land in it. The rhythm now comes from
              one deliberate 2x2 feature tile instead, and `dense` backfills the
              hole it would otherwise leave. The span starts at sm: on a
              two-column phone grid a 2x2 tile is the whole width, and its rows
              would have no single-unit sibling to take their height from. */}
          <div className="mt-12 grid grid-flow-row-dense grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            <PhotoProvider maskOpacity={0.9}>
              {gallery.map((image, index) => (
                <figure
                  key={image.id}
                  className={`lift relative aspect-square overflow-hidden rounded-xl border border-hairline ${
                    index === 0 ? "sm:col-span-2 sm:row-span-2" : ""
                  }`}
                >
                  <ZoomImage
                    alt={image.alt}
                    className="cursor-zoom-in object-cover"
                    fill
                    sizes={
                      index === 0
                        ? "(min-width: 64rem) 50vw, (min-width: 40rem) 67vw, 50vw"
                        : "(min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw"
                    }
                    src={image.imageUrl}
                    overlay={
                      image.label || image.submittedBy ? (
                        <>
                          {image.label}
                          {image.submittedBy ? (
                            <span className="block font-normal normal-case tracking-normal text-ink-dim">
                              {t("sharedBy", { name: image.submittedBy })}
                            </span>
                          ) : null}
                        </>
                      ) : undefined
                    }
                  />
                  {image.label || image.submittedBy ? (
                    <figcaption className="on-dark pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-scrim to-transparent px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-ink">
                      {image.label}
                      {image.submittedBy ? (
                        <span className="block font-normal normal-case tracking-normal text-ink-dim">
                          {t("sharedBy", { name: image.submittedBy })}
                        </span>
                      ) : null}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </PhotoProvider>

            {instagram ? (
              <a
                className="lift relative flex aspect-square flex-col justify-between overflow-hidden rounded-xl bg-accent p-4 text-accent-ink md:p-6"
                href={instagram.url}
                rel="noreferrer"
                target="_blank"
              >
                <FaInstagram aria-hidden className="size-7 md:size-9" />
                <span>
                  <span className="display block text-(length:--text-h3) leading-tight">
                    {t("instagramCard")}
                  </span>
                  {instagramHandle ? (
                    <span className="mt-2 block text-xs font-black uppercase tracking-[0.16em] opacity-90">
                      {instagramHandle}
                    </span>
                  ) : null}
                </span>
              </a>
            ) : null}
          </div>
        </section>

        {/* 5 — Reviews. Rating plate + a ruled ledger of the newest five —
            no cards, no avatars. The plate's figures are Google's live totals
            when the Places key is set; otherwise they are derived from the
            CMS rows on show. */}
        {reviews.length ? (
          <div className="bg-paper-3">
            <section className="mx-auto max-w-6xl px-4 py-24 md:px-8">
              <h2 className="display text-(length:--text-h2)" id="reviews">
                {content?.testimonialsTitle ?? "What members say"}
              </h2>

              <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-16">
                <aside className="plate self-start p-6 md:sticky md:top-28">
                  {google ? (
                    <>
                      <p className="display text-(length:--text-price) leading-none tabular-nums">
                        {ratingValue.toFixed(1)}
                      </p>
                      <p className="mt-2 text-accent text-xl leading-none">
                        <span aria-hidden>
                          {"★".repeat(Math.round(ratingValue))}
                        </span>
                        <span className="sr-only">
                          {t("starsLabel", { rating: ratingValue.toFixed(1) })}
                        </span>
                      </p>
                      <p className="mt-5 flex items-center gap-2 text-ink-dim text-sm">
                        <FcGoogle aria-hidden className="size-4 shrink-0" />
                        {google.count
                          ? t("reviewsCount", { count: google.count })
                          : t("reviewsNewest")}
                      </p>
                    </>
                  ) : (
                    <p className="flex items-center gap-2 font-semibold text-sm">
                      <FcGoogle aria-hidden className="size-5 shrink-0" />
                      {t("reviewsSelected")}
                    </p>
                  )}
                  <a
                    className="cta mt-6 w-full"
                    href={GOOGLE_REVIEWS_URL}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {t("readAllReviews")}
                  </a>
                </aside>

                <ol className="border-ink border-y-2">
                  {reviews.map((review) => (
                    <li
                      key={review.id}
                      className="border-hairline border-b py-7 last:border-b-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="text-accent text-sm leading-none">
                          <span aria-hidden>{"★".repeat(review.rating)}</span>
                          <span className="sr-only">
                            {t("starsLabel", { rating: review.rating })}
                          </span>
                        </p>
                        {review.reviewedAt ? (
                          <p className="text-ink-dim text-xs">
                            {review.reviewedAt}
                          </p>
                        ) : null}
                      </div>
                      <blockquote className="mt-3 whitespace-pre-line text-(length:--text-lead) leading-snug">
                        “{review.quote}”
                      </blockquote>
                      <p className="mt-4 font-black text-xs uppercase tracking-[0.14em]">
                        {"— "}
                        {"authorUrl" in review && review.authorUrl ? (
                          <a
                            className="underline decoration-hairline underline-offset-4 hover:decoration-current"
                            href={review.authorUrl}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {review.author}
                          </a>
                        ) : (
                          review.author
                        )}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        ) : null}

        {/* 6 + 7 — FAQ and location as one diptych: the questions take the
            wide column, the address and map stand beside them. Two short
            sections that each left half a row empty now fill one. */}
        <div className="mx-auto grid max-w-6xl gap-16 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
          <section>
            <h2 className="display mb-10 text-(length:--text-h2)" id="faq">
              {content?.faqTitle ?? "FAQ"}
            </h2>
            <FaqAccordion items={faq} />
          </section>

          <section className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display text-(length:--text-h2)" id="location">
              {content?.locationTitle ?? "Find us"}
            </h2>
            <p className="mt-6 text-(length:--text-lead) text-ink-dim">
              {content?.locationAddress}
            </p>
            {content?.mapEmbedUrl ? (
              <div className="mt-8 overflow-hidden rounded-2xl border border-hairline">
                <iframe
                  allowFullScreen
                  className="aspect-4/3 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={content.mapEmbedUrl}
                  title={t("mapTitle")}
                />
              </div>
            ) : null}
          </section>
        </div>

        {/* 8 — Closing CTA */}
        <section className="on-dark bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-28 md:px-8 md:py-36">
            <p className="text-sm font-black uppercase tracking-[0.32em] text-accent-2">
              {t("closingKicker")}
            </p>
            <h2 className="display mt-5 max-w-4xl text-(length:--text-h2)">
              {t.rich("closingTitle", {
                br: () => <br />,
                accent: (chunks) => (
                  <span className="text-accent-2">{chunks}</span>
                ),
              })}
            </h2>
            <p className="mt-6 max-w-xl text-(length:--text-lead) leading-relaxed text-ink-dim">
              {t("closingBody")}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a className="cta" href={wa()} rel="noreferrer" target="_blank">
                {content?.primaryCtaText ?? "BOOK A CLASS"}
              </a>
              <a className="cta cta-quiet" href="#classes">
                {t("seeClasses")}
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFab
        googleReviewHref={content?.googleReviewUrl ?? undefined}
        instagramHref={instagram?.url}
        whatsappHref={wa()}
      />
      <PublicFooter social={social} />
    </>
  );
}
