import { EditorialHero } from "@/components/EditorialHero";
import { notFound } from "next/navigation";
import Link from "next/link";
import { venues, mapsSearch } from "@/data/hospitality";
import { isLocale } from "@/types/content";
import { GoogleVenuePhoto } from "@/components/GoogleVenuePhoto";
import { appBaseUrl } from "@/lib/qr";

export function generateStaticParams() {
  return ["bg", "en"].flatMap((locale) =>
    venues.map((v) => ({ locale, slug: v.id })),
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const v = venues.find((v) => v.id === slug);
  if (!v) return {};
  return {
    title: v.name,
    description: v[locale],
    alternates: {
      canonical: `/${locale}/venues/${slug}`,
      languages: { bg: `/bg/venues/${slug}`, en: `/en/venues/${slug}` },
    },
  };
}
export default async function VenuePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const v = venues.find((v) => v.id === slug);
  if (!v) notFound();
  const bg = locale === "bg",
    summer = (v.categories as readonly string[]).includes("summer");
  const json = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: v.name,
    description: v[locale],
    url: `${appBaseUrl()}/${locale}/venues/${slug}`,
    sameAs: v.url,
  };
  return (
    <main className="venue-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(json).replace(/</g, "\\u003c"),
        }}
      />
      <EditorialHero
        locale={locale}
        chapter={bg ? "04 / МЯСТО С ХАРАКТЕР" : "04 / A PLACE WITH CHARACTER"}
        title={v.name}
        description={v[locale]}
        actionHref={`/${locale}/eat`}
        actionLabel={bg ? "Всички заведения" : "All venues"}
      />
      <div className="venue-detail-photo">
        <GoogleVenuePhoto
          venueId={v.id}
          venueName={v.name}
          query={v.search}
          locale={locale}
          kind={
            (v.categories as readonly string[]).includes("nightlife")
              ? "nightlife"
              : "dining"
          }
          enabled={Boolean(process.env.GOOGLE_PLACES_API_KEY)}
        />
      </div>

      <div className="venue-detail-actions">
        <a
          className="button"
          href={mapsSearch(v.search)}
          target="_blank"
          rel="noreferrer"
        >
          Google Maps ↗
        </a>
        <a
          className="button secondary"
          href={v.url}
          target="_blank"
          rel="noreferrer"
        >
          {bg ? "Официален профил / информация" : "Profile / information"} ↗
        </a>
      </div>
      <section>
        <h2>{bg ? "Преди посещението" : "Before visiting"}</h2>
        <p>
          {summer
            ? bg
              ? "Плажен обект. Актуалният сезон, отварянето и програмата не са потвърдени. Свържи се директно с екипа."
              : "Beach venue. The current season, operation and programme are not confirmed. Contact the team directly."
            : bg
              ? "Потвърди актуалното работно време, условията и достъпността директно със заведението."
              : "Confirm current opening hours, visitor conditions and accessibility directly with the venue."}
        </p>
        <small>
          {bg ? "Последна проверка на записа" : "Record last checked"}:{" "}
          {v.checked}
        </small>
        <a className="text-link" href={v.url} target="_blank" rel="noreferrer">
          {bg ? "Източник на информацията" : "Information source"} ↗
        </a>
      </section>
      <div className="venue-detail-actions">
        <Link className="button" href={`/${locale}/preview#ds-library`}>
          {bg ? "Обратно към библиотеката" : "Back to the library"}
        </Link>
        <Link className="button secondary" href={`/${locale}/map`}>
          {bg ? "Културната карта" : "Cultural map"}
        </Link>
      </div>
    </main>
  );
}
