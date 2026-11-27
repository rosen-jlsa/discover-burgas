import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { MapExplorer } from "@/components/MapExplorer";
import { loadPublishedLandmarks } from "@/lib/backend";
import { isLocale } from "@/types/content";
import "./map-experience.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title:
      locale === "bg" ? "Карта на културните места" : "Cultural places map",
    description:
      locale === "bg"
        ? "Открий културни, исторически и природни места в Бургас и региона."
        : "Discover cultural, historic and natural places across Burgas and the surrounding region.",
    alternates: {
      canonical: `/${locale}/map`,
      languages: { bg: "/bg/map", en: "/en/map" },
    },
  };
}

export default async function MapPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const landmarks = await loadPublishedLandmarks();
  const bg = locale === "bg";
  return (
    <div className="atlas-map-page atlas-map-studio">
      <section className="atlas-map-intro" aria-labelledby="atlas-title">
        <div className="atlas-map-intro-inner">
          <div className="atlas-map-topline">
            <span>
              <Compass size={15} />
              {bg
                ? "DISCOVER BURGAS / ЖИВАТА КАРТА"
                : "DISCOVER BURGAS / THE LIVING MAP"}
            </span>
            <Link href={`/${locale}/preview#ds-library`}>
              {bg ? "Обратно в библиотеката" : "Back to the library"}
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="atlas-map-title-row">
            <h1 id="atlas-title">
              {bg ? (
                <>
                  Всяка точка.
                  <br />
                  <em>Нова история.</em>
                </>
              ) : (
                <>
                  Every pin.
                  <br />
                  <em>A new story.</em>
                </>
              )}
            </h1>
            <div className="atlas-map-description">
              <span className="atlas-chapter">
                02 / {bg ? "ОТКРИВАТЕЛСТВО" : "EXPLORATION"}
              </span>
              <p>
                {bg
                  ? "Излез от страниците. Открий музеите, старите улици и местата край морето — и избери своята следваща спирка."
                  : "Step beyond the pages. Discover museums, old streets and places by the sea — then choose your next stop."}
              </p>
              <Link href={`/${locale}/routes/burgas-centre-stories`}>
                {bg ? "Разходка из центъра" : "A walk through the centre"}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="atlas-map-edition">
            <span>{bg ? "БУРГАС И РЕГИОНА" : "BURGAS & THE REGION"}</span>
            <span>
              {String(landmarks.length).padStart(2, "0")}{" "}
              {bg ? "МЕСТА ЗА ОТКРИВАНЕ" : "PLACES TO DISCOVER"}
            </span>
          </div>
        </div>
      </section>
      <section
        className="atlas-map-explore"
        id="explore-map"
        aria-label={
          bg ? "Карта и каталог на местата" : "Map and place directory"
        }
      >
        <MapExplorer items={landmarks} locale={locale} />
      </section>
    </div>
  );
}
