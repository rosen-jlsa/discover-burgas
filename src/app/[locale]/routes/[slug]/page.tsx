import { EditorialHero } from "@/components/EditorialHero";
import Image from "@/components/SafeImage";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  MoveDownRight,
} from "lucide-react";
import { notFound } from "next/navigation";
import { MapExplorer } from "@/components/MapExplorer";
import { NavigationLinks } from "@/components/NavigationLinks";
import { loadPublishedLandmarks, loadRoute } from "@/lib/backend";
import { isLocale } from "@/types/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const route = await loadRoute(slug);
  if (!route) return {};
  return {
    title: route.translations[locale].title,
    description: route.translations[locale].description,
    alternates: {
      canonical: `/${locale}/routes/${slug}`,
      languages: { "bg-BG": `/bg/routes/${slug}`, en: `/en/routes/${slug}` },
    },
  };
}

export default async function RoutePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [route, all] = await Promise.all([
    loadRoute(slug),
    loadPublishedLandmarks(),
  ]);
  if (!route) notFound();
  const bg = locale === "bg";
  const bySlug = new Map(all.map((item) => [item.slug, item]));
  const items = route.stops
    .map((s) => bySlug.get(s.landmarkSlug))
    .filter((item) => item !== undefined);
  const walking = route.transportMode === "WALKING";
  const modeLabel = walking
    ? bg
      ? "ПЕШЕХОДЕН МАРШРУТ"
      : "WALKING ROUTE"
    : route.transportMode === "DRIVING"
      ? bg
        ? "МАРШРУТ С АВТОМОБИЛ"
        : "DRIVING ROUTE"
      : bg
        ? "СМЕСЕН РЕГИОНАЛЕН МАРШРУТ"
        : "MIXED REGIONAL ROUTE";
  const scopeLabel = walking
    ? bg
      ? "БУРГАС · ЦЕНТЪР"
      : "BURGAS · CENTRE"
    : bg
      ? "БУРГАСКИ РЕГИОН"
      : "BURGAS REGION";
  return (
    <main className="cultural-route-page">
      <EditorialHero
        locale={locale}
        chapter={`${bg ? "03 / МАРШРУТИ" : "03 / ROUTES"} · ${modeLabel}`}
        title={route.translations[locale].title}
        description={route.translations[locale].description}
        actionHref="#route-stops"
        actionLabel={bg ? "Виж спирките" : "Explore the stops"}
        image={
          items[0]?.images[0]
            ? {
                src: items[0].images[0].path,
                alt: items[0].translations[locale].name,
                credit: items[0].images[0].attribution,
              }
            : undefined
        }
      >
        <span>
          {route.stops.length} {bg ? "спирки" : "stops"} / {scopeLabel}
        </span>
      </EditorialHero>
      <section className="cultural-route-body" id="route-stops">
        <div className="cultural-route-body-inner">
          <div className="route-content-head">
            <div>
              <p className="cultural-route-eyebrow">
                {bg ? "ТВОЯТ МАРШРУТ" : "YOUR ROUTE"}
              </p>
              <h2>
                {bg ? "История във всяка спирка" : "A story at every stop"}
              </h2>
            </div>
            <p>
              {bg
                ? "Избери спирка, научи нейната история и продължи към следващото място. Навигацията ще се отвори в предпочитаното от теб приложение."
                : "Choose a stop, discover its story, then continue to the next place. Directions open in the map app you choose."}
            </p>
          </div>
          <div className="route-experience-grid">
            <div className="route-timeline">
              {route.stops.map((stop, i) => {
                const item = bySlug.get(stop.landmarkSlug);
                if (!item) return null;
                return (
                  <article
                    className="route-timeline-stop"
                    key={stop.landmarkSlug}
                  >
                    <div className="route-timeline-index">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <i />
                    </div>
                    <div className="route-timeline-card">
                      {item.images[0] && (
                        <div className="route-stop-photo">
                          <Image
                            src={item.images[0].path}
                            fill
                            sizes="(max-width:760px) 90vw, 600px"
                            alt={item.translations[locale].name}
                          />
                        </div>
                      )}
                      <div className="route-stop-kicker">
                        <span>
                          {bg ? "СПИРКА" : "STOP"}{" "}
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>
                          <MapPin size={13} />
                          {item.area}
                        </span>
                      </div>
                      <h3>
                        <Link href={`/${locale}/places/${item.slug}`}>
                          {item.translations[locale].name}
                        </Link>
                      </h3>
                      <p>{stop.note[locale]}</p>
                      <div className="route-stop-actions">
                        <Link
                          className="route-story-link"
                          href={`/${locale}/places/${item.slug}`}
                        >
                          {bg ? "Открий историята" : "Discover the story"}
                          <ArrowUpRight size={15} />
                        </Link>
                        <NavigationLinks item={item} locale={locale} compact />
                      </div>
                    </div>
                    {i < route.stops.length - 1 && (
                      <MoveDownRight
                        className="route-timeline-down"
                        size={15}
                      />
                    )}
                  </article>
                );
              })}
              <aside className="route-travel-note">
                <span>
                  <Compass size={17} />
                </span>
                <div>
                  <strong>
                    {bg ? "Навигация според теб" : "Directions your way"}
                  </strong>
                  <p>
                    {bg
                      ? "Избери Google Maps, Apple Maps или Waze. Външното приложение изчислява актуалния път според трафика и условията."
                      : "Choose Google Maps, Apple Maps or Waze. Your map app calculates current directions using live traffic and conditions."}
                  </p>
                </div>
              </aside>
            </div>
            <aside className="route-map-column">
              <div className="route-map-card">
                <div className="route-map-card-head">
                  <div>
                    <p>{bg ? "ПОГЛЕД ОТГОРЕ" : "THE ROUTE AT A GLANCE"}</p>
                    <strong>
                      {bg ? "Карта на спирките" : "Map of the stops"}
                    </strong>
                  </div>
                  <span>
                    <MapPin size={14} />
                    {items.length}
                  </span>
                </div>
                <div className="route-map">
                  <MapExplorer items={items} locale={locale} compact />
                </div>
                <div className="route-map-legend">
                  <span>
                    <i />
                    {bg ? "Спирки по маршрута" : "Route stops"}
                  </span>
                  <span>
                    {bg ? "Маркерите са избираеми" : "Markers are interactive"}
                  </span>
                </div>
              </div>
              <div className="route-map-tip">
                <Compass size={17} />
                <p>
                  {bg
                    ? "Отвори картата в по-голям изглед и потърси други места наблизо."
                    : "Open the map in a larger view to find other places nearby."}
                  <Link href={`/${locale}/map`}>
                    {bg ? "Към картата" : "Explore the map"}
                    <ArrowRight size={13} />
                  </Link>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
