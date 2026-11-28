import { EditorialHero } from "@/components/EditorialHero";
import Image from "@/components/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/FavoriteButton";
import { SaveOffline } from "@/components/OfflineStories";
import { MapExplorer } from "@/components/MapExplorer";
import { NavigationLinks } from "@/components/NavigationLinks";
import { loadLandmark, loadPublishedLandmarks } from "@/lib/backend";
import { nearby } from "@/lib/geo";
import { appBaseUrl } from "@/lib/qr";
import { copy } from "@/lib/ui";
import { isLocale } from "@/types/content";

export async function generateStaticParams() {
  return (await loadPublishedLandmarks()).flatMap((item) =>
    ["bg", "en"].map((locale) => ({ locale, slug: item.slug })),
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const item = await loadLandmark(slug);
  return item && isLocale(locale)
    ? {
        title: item.translations[locale].name,
        description: item.translations[locale].short,
        alternates: {
          canonical: `/${locale}/places/${slug}`,
          languages: {
            "bg-BG": `/bg/places/${slug}`,
            en: `/en/places/${slug}`,
          },
        },
        openGraph: {
          title: item.translations[locale].name,
          description: item.translations[locale].short,
          url: `/${locale}/places/${slug}`,
          images: item.images[0]
            ? [
                {
                  url: item.images[0].path,
                  alt: item.translations[locale].name,
                },
              ]
            : [],
        },
      }
    : {};
}

export default async function PlacePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const all = await loadPublishedLandmarks();
  const item = all.find((place) => place.slug === slug);
  if (!item) notFound();
  const t = item.translations[locale],
    ui = copy[locale],
    image = item.images[0],
    near = nearby(item, all);
  const isIsland = item.slug === "st-anastasia-island",
    isAquae = item.slug === "aquae-calidae";
  const schemaType =
    item.category === "museums" ? "Museum" : "TouristAttraction";
  const base = appBaseUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: t.name,
    description: t.description,
    url: `${base}/${locale}/places/${item.slug}`,
    inLanguage: locale,
    image: image ? `${base}${image.path}` : undefined,
    address: item.address
      ? {
          "@type": "PostalAddress",
          streetAddress: item.address,
          addressLocality: item.municipality,
          addressCountry: "BG",
        }
      : undefined,
    geo:
      item.latitude !== null && item.longitude !== null
        ? {
            "@type": "GeoCoordinates",
            latitude: item.latitude,
            longitude: item.longitude,
          }
        : undefined,
    sameAs: item.officialUrl ? [item.officialUrl] : undefined,
  };
  const unknown =
    locale === "bg"
      ? "Няма публикувана проверена информация."
      : "No verified information is currently published.";
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <EditorialHero
        locale={locale}
        chapter={`${locale === "bg" ? "01 / ИСТОРИЯТА НА МЯСТОТО" : "01 / THE STORY OF A PLACE"} · ${item.area}`}
        title={t.name}
        description={t.short}
        image={
          image
            ? { src: image.path, alt: t.name, credit: image.attribution }
            : undefined
        }
      >
        <p className="experience-verified">
          {ui.verified}: {item.lastVerifiedAt}
          {isIsland &&
            (locale === "bg" ? " · Достъп с кораб" : " · Boat access")}
          {isAquae &&
            (locale === "bg"
              ? " · Необходим е транспорт"
              : " · Transport required")}
        </p>
        <div className="experience-place-actions">
          <NavigationLinks item={item} locale={locale} compact />
          <FavoriteButton slug={item.slug} locale={locale} />
        </div>
      </EditorialHero>
      <section className="section">
        <div className="shell story-layout">
          <article className="story-main">
            <p className="eyebrow">{ui.history}</p>
            <h2>{t.description}</h2>
            <p>{t.history}</p>
            <SaveOffline slug={slug} locale={locale} />
          </article>
          <aside className="facts-box">
            <h2>{ui.facts}</h2>
            <ol>
              {t.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
      <section className="visitor-info-section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                {locale === "bg" ? "ПЛАНИРАЙ ПОСЕЩЕНИЕТО" : "PLAN YOUR VISIT"}
              </p>
              <h2 className="display">
                {locale === "bg"
                  ? "Проверено преди тръгване."
                  : "Check before you go."}
              </h2>
            </div>
            <p>
              {locale === "bg"
                ? "Променящи се данни се показват само когато имат проследим източник и дата на проверка."
                : "Changing visitor details are shown only when they have a traceable source and verification date."}
            </p>
          </div>
          <div className="visitor-info-grid">
            <article>
              <span>{locale === "bg" ? "Работно време" : "Opening hours"}</span>
              <strong>{item.openingHours || unknown}</strong>
            </article>
            <article>
              <span>{locale === "bg" ? "Достъпност" : "Accessibility"}</span>
              <strong>{item.accessibility || unknown}</strong>
            </article>
            <article>
              <span>{locale === "bg" ? "Вход" : "Admission"}</span>
              <strong>{item.entryFees || unknown}</strong>
            </article>
          </div>
          {item.officialUrl && (
            <a
              className="text-link visitor-official-link"
              href={item.officialUrl}
              target="_blank"
              rel="noreferrer"
            >
              {locale === "bg"
                ? "Провери актуалната информация в официалния източник"
                : "Check current information at the official source"}
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </section>
      {item.images.length > 0 && (
        <section className="shell landmark-gallery" aria-label={locale === "bg" ? "Фотографии на мястото" : "Photographs of this place"}>
          <h2>{locale === "bg" ? "Погледни по-отблизо." : "Take a closer look."}</h2>
          <div className="landmark-gallery-grid">
            {item.images.map((photo, index) => <figure key={photo.path}>
              <div className="landmark-gallery-frame"><Image src={photo.path} alt={`${t.name} — ${locale === "bg" ? "снимка" : "photograph"} ${index + 1}`} fill sizes="(max-width:760px) 90vw, 600px" style={{objectFit:"contain"}} /></div>
              <figcaption className="experience-photo-credit">{photo.attribution} · <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{locale === "bg" ? "Оригинал и лиценз" : "Original and licence"}</a></figcaption>
            </figure>)}
          </div>
        </section>
      )}
      {item.slug === "arena-burgas" && (
        <p className="shell photo-context">
          {locale === "bg"
            ? "Архивна снимка от юли 2021 г., преди откриването на залата. Не показва оформлението за събитието през 2027 г."
            : "Archive photograph from July 2021, before the arena opened. It does not show the 2027 event setup."}
        </p>
      )}
      {item.slug === "ropotamo-boat-pier" && (
        <p className="shell photo-context">
          {locale === "bg"
            ? "Снимката показва разходка с лодка по река Ропотамо. За началната точка използвай проверения маркер на посетителския пристан."
            : "The photograph shows a boat trip on the Ropotamo River. Use the verified visitor-pier marker for the departure point."}
        </p>
      )}
      <section className="location-grid">
        <div className="location-copy">
          <p className="eyebrow" style={{ color: "var(--gold)" }}>
            {locale === "bg" ? "Точно местоположение" : "Exact location"}
          </p>
          <h2 className="display">
            {locale === "bg" ? "Намери пътя." : "Find your way."}
          </h2>
          <p>{item.address}</p>
          {isIsland && (
            <p>
              {locale === "bg"
                ? "Не следвай пешеходно упътване през водата. Провери официалния график на корабите преди посещение."
                : "Do not follow walking directions across the water. Check the official boat schedule before visiting."}
            </p>
          )}
          <NavigationLinks item={item} locale={locale} />
        </div>
        <MapExplorer items={[item]} locale={locale} compact />
      </section>
      <section className="section soft">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">{ui.nearby}</p>
              <h2 className="display">
                {locale === "bg"
                  ? "Следващата история е близо."
                  : "The next story is close."}
              </h2>
            </div>
            <p>
              {locale === "bg"
                ? "Показваме места до 3 км по права линия. Упътванията са в избраното приложение."
                : "Showing places within 3 km as the crow flies. Directions open in your chosen app."}
            </p>
          </div>
          {near.length ? (
            <div className="nearby-cards">
              {near.map(({ item: next, distanceKm }) => (
                <Link
                  className="nearby-card"
                  href={`/${locale}/places/${next.slug}`}
                  key={next.slug}
                >
                  <span>
                    {distanceKm < 1
                      ? `${Math.round(distanceKm * 1000)} m`
                      : `${distanceKm.toFixed(1)} km`}
                  </span>
                  <h3>{next.translations[locale].name}</h3>
                  <p>{next.translations[locale].short}</p>
                  <span>{ui.learn} →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p>
              <Link className="text-link" href={`/${locale}/map`}>
                {locale === "bg"
                  ? "Няма други места в радиус 3 км. Разгледай цялата карта →"
                  : "No other places within 3 km. Explore the full map →"}
              </Link>
            </p>
          )}
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">{ui.sources}</p>
              <h2 className="display">
                {locale === "bg"
                  ? "Проверимо, не измислено."
                  : "Verifiable, not invented."}
              </h2>
            </div>
            <p>
              {locale === "bg"
                ? "Съдържанието се публикува само с проследим източник и дата на последна проверка."
                : "Content is published only with a traceable source and a last-checked date."}
            </p>
          </div>
          <div className="source-list">
            {item.sources.map((source) => (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                key={source.url}
              >
                <span>
                  <strong>{source.title}</strong>
                  <br />
                  <small>
                    {source.publisher} · {source.verifiedAt}
                  </small>
                </span>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section soft">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">QR</p>
              <h2 className="display">
                {locale === "bg"
                  ? "Знакът към тази история."
                  : "The sign for this story."}
              </h2>
            </div>
            <Link className="button" href={`/${locale}/demo/sign/${item.slug}`}>
              {locale === "bg" ? "Отвори печатния знак" : "Open printable sign"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
