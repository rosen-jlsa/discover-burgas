import Image from "@/components/SafeImage";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Coffee, Utensils, Waves, ScanLine } from "lucide-react";
import { notFound } from "next/navigation";
import { PlaceCard } from "@/components/PlaceCard";
import { MapExplorer } from "@/components/MapExplorer";
import { PhoneJourney } from "@/components/PhoneJourney";
import { GuideHero } from "@/components/GuideHero";
import { DiscoveryCollection } from "@/components/DiscoveryCollection";
import { loadPublishedLandmarks, loadRoutes } from "@/lib/backend";
import { isLocale } from "@/types/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "bg"
        ? "Открий Бургас — културен гид, карта и маршрути"
        : "Discover Burgas — Cultural Guide, Map & Routes",
    description:
      locale === "bg"
        ? "Открий културните истории на Бургас и региона. Сканирай QR код, разгледай интерактивната карта и намери следващото място."
        : "Discover the cultural stories of Burgas and its region. Scan a QR code, explore the interactive map and find your next place.",
    robots: { index: false, follow: false },
    alternates: {
      canonical: `/${locale}/classic`,
      languages: { "bg-BG": "/bg", en: "/en" },
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bg = locale === "bg";
  const [places, routes] = await Promise.all([
    loadPublishedLandmarks(),
    loadRoutes(),
  ]);
  const featuredSlugs = [
    "archaeological-museum",
    "ancient-nessebar",
    "sozopol-archaeological-museum",
  ];
  const featured = featuredSlugs
    .map((slug) => places.find((place) => place.slug === slug))
    .filter((place): place is NonNullable<typeof place> => Boolean(place));
  const route = routes[0];
  const central = places.filter((p) =>
    route?.stops.some((s) => s.landmarkSlug === p.slug),
  );
  return (
    <div className="editorial-home rebuild-home inspired-home">
      <GuideHero locale={locale} />
      <DiscoveryCollection routes={routes} places={places} locale={locale} />
      <section id="discover-next" className="shell aevo-statement">
        <div className="aevo-statement-head">
          <p className="aevo-overline">
            {bg
              ? "ГРАДЪТ Е ПО-БЛИЗО, ОТКОЛКОТО МИСЛИШ"
              : "THE CITY IS CLOSER THAN YOU THINK"}
          </p>
          <h2>
            {bg
              ? "Не просто виждаш мястото. Разбираш защо е важно."
              : "You don't just see the place. You understand why it matters."}
          </h2>
        </div>
        <div className="aevo-statement-detail">
          <p>
            {bg
              ? "Един QR знак отваря проверена история, карта и следваща спирка. Без приложение, без регистрация — само Бургас, разказан място по място."
              : "One QR sign opens a verified story, map and your next stop. No app, no account — just Burgas, told one place at a time."}
          </p>
          <div className="aevo-proof-row">
            <span>
              <i>01</i>
              {bg ? "Сканирай на място" : "Scan on location"}
            </span>
            <span>
              <i>02</i>
              {bg ? "Открий историята" : "Discover the story"}
            </span>
            <span>
              <i>03</i>
              {bg ? "Тръгни към следващото" : "Head to the next place"}
            </span>
          </div>
        </div>
      </section>
      <section id="explore" className="shell choose-path">
        <p className="eyebrow">
          {bg ? "КАКВО ТИ СЕ ПРАВИ?" : "WHAT ARE YOU IN THE MOOD FOR?"}
        </p>
        <div className="path-grid">
          <Link href={`/${locale}/map`}>
            <span>01</span>
            <strong>{bg ? "Да откривам" : "Explore"}</strong>
            <small>
              {bg ? "История и култура" : "History & culture"}
              <ArrowUpRight />
            </small>
          </Link>
          <Link href={`/${locale}/eat?category=nightlife`}>
            <span>02</span>
            <strong>{bg ? "Да изляза" : "Go out"}</strong>
            <small>
              {bg ? "Вечеря и нощен живот" : "Dining & nightlife"}
              <ArrowUpRight />
            </small>
          </Link>
          <Link href={`/${locale}/stay`}>
            <span>03</span>
            <strong>{bg ? "Да остана" : "Stay longer"}</strong>
            <small>
              {bg ? "Места за нощувка" : "Places to stay"}
              <ArrowUpRight />
            </small>
          </Link>
        </div>
      </section>
      <PhoneJourney locale={locale} />
      <section className="rebuild-map-section">
        <div className="shell rebuild-map-head">
          <div>
            <p className="eyebrow">
              {bg ? "БУРГАС, НА ЕДНА КАРТА" : "BURGAS, ON ONE MAP"}
            </p>
            <h2>{bg ? "Избери посока." : "Pick a direction."}</h2>
          </div>
          <p>
            {bg
              ? "Разгледай реални места, отвори история или намери следваща спирка наблизо."
              : "Browse real places, open a story or find your next stop nearby."}
          </p>
          <Link className="button" href={`/${locale}/map`}>
            {bg ? "Цялата карта" : "Full map"}
            <ArrowUpRight />
          </Link>
        </div>
        <div className="shell rebuild-live-map">
          <MapExplorer items={places} locale={locale} compact />
        </div>
      </section>
      <section className="section shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              {bg ? "ИЗБРАНИ ИСТОРИИ" : "SELECTED STORIES"}
            </p>
            <h2>{bg ? "Места с характер." : "Places with character."}</h2>
          </div>
          <Link className="text-link" href={`/${locale}/map`}>
            {bg ? `Виж всички ${places.length}` : `See all ${places.length}`}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="places-grid">
          {featured.map((p, i) => (
            <PlaceCard key={p.slug} item={p} locale={locale} index={i + 1} />
          ))}
        </div>
      </section>
      <section className="section shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">{bg ? "ОКОЛО БУРГАС" : "AROUND BURGAS"}</p>
            <h2>
              {bg
                ? "Един град. Цял регион за откриване."
                : "One city. A whole region to discover."}
            </h2>
          </div>
          <Link className="text-link" href={`/${locale}/map`}>
            {bg ? "Отвори регионалната карта" : "Open the regional map"}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="path-grid regional-paths">
          <Link href={`/${locale}/routes/north-coast-heritage`}>
            <span>01</span>
            <strong>{bg ? "Северен бряг" : "North coast"}</strong>
            <small>
              {bg
                ? "Поморие и Несебър · с автомобил"
                : "Pomorie & Nessebar · driving"}
              <ArrowUpRight />
            </small>
          </Link>
          <Link href={`/${locale}/routes/south-coast-discovery`}>
            <span>02</span>
            <strong>{bg ? "Южен бряг" : "South coast"}</strong>
            <small>
              {bg
                ? "Созопол, Бегликташ и Ропотамо · смесен"
                : "Sozopol, Begliktash & Ropotamo · mixed"}
              <ArrowUpRight />
            </small>
          </Link>
          <Link href={`/${locale}/map`}>
            <span>03</span>
            <strong>{bg ? "Всички места" : "All places"}</strong>
            <small>
              {bg ? "Филтър „Около Бургас“" : "Use the Around Burgas filter"}
              <ArrowUpRight />
            </small>
          </Link>
        </div>
      </section>
      {route && (
        <section className="section shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                {bg ? "Пеша през центъра" : "Walk through the centre"}
              </p>
              <h2 className="display">
                {bg
                  ? "Една разходка. Много истории."
                  : "One walk. Many stories."}
              </h2>
            </div>
          </div>
          <div className="editorial-route">
            <div className="route-map-preview">
              <MapExplorer items={central} locale={locale} compact />
            </div>
            <div className="editorial-stops">
              {route.stops.map((s, i) => {
                const p = places.find((p) => p.slug === s.landmarkSlug);
                return p ? (
                  <Link key={p.slug} href={`/${locale}/places/${p.slug}`}>
                    <span>{i + 1}</span>
                    <strong>{p.translations[locale].name}</strong>
                    <ArrowUpRight size={18} />
                  </Link>
                ) : null;
              })}
              <Link className="button" href={`/${locale}/routes/${route.slug}`}>
                {bg ? "Виж маршрута" : "View route"}
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}
      <section className="section shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              {bg ? "Отдели време за себе си" : "Make time for yourself"}
            </p>
            <h2 className="display">
              {bg ? "Пауза между историите." : "A pause between stories."}
            </h2>
          </div>
          <Link className="text-link" href={`/${locale}/eat`}>
            {bg ? "Разгледай местата" : "Explore places"}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="leisure-grid">
          {[
            { Icon: Coffee, bg: "За кафе", en: "For coffee", filter: "coffee" },
            {
              Icon: Utensils,
              bg: "За вечеря",
              en: "For dinner",
              filter: "dinner",
            },
            {
              Icon: Waves,
              bg: "Край морето",
              en: "By the sea",
              filter: "seaside",
            },
          ].map(({ Icon, ...c }) => (
            <Link
              className={`leisure-tile ${c.filter}`}
              key={c.filter}
              href={`/${locale}/eat?category=${c.filter}`}
            >
              <div className="leisure-art" aria-hidden="true">
                <Icon strokeWidth={1} size={86} />
              </div>
              <div>
                <h3>{bg ? c.bg : c.en}</h3>
                <ArrowUpRight />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="shell stay-banner">
        <div className="stay-art" aria-hidden="true">
          <Waves size={90} strokeWidth={1} />
          <span>
            BURGAS
            <br />
            STAY A LITTLE LONGER
          </span>
        </div>
        <div>
          <p className="eyebrow">
            {bg ? "Твоето време край морето" : "Your time by the sea"}
          </p>
          <h2 className="display">
            {bg ? "Остани още малко." : "Stay a little longer."}
          </h2>
          <p>
            {bg
              ? "Намери място за нощувка и остави още един ден за открития."
              : "Find a place to stay and leave another day for discovery."}
          </p>
          <Link className="button" href={`/${locale}/stay`}>
            {bg ? "Разгледай възможностите" : "Explore your options"}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section className="section shell history-teaser">
        <div>
          <p className="eyebrow">
            {bg ? "Градът зад местата" : "The city behind the places"}
          </p>
          <h2 className="display">
            {bg ? "Как Бургас стана Бургас." : "How Burgas became Burgas."}
          </h2>
          <p>
            {bg
              ? "Проследи развитието на града и открий историите, които свързват неговото минало с настоящето."
              : "Explore the city's development and the stories connecting its past with its present."}
          </p>
          <Link className="button secondary" href={`/${locale}/story`}>
            {bg ? "Открий историята" : "Discover the story"}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="history-photo">
          <Image
            src="/images/ethnographic.jpg"
            alt={
              bg ? "Етнографски музей — Бургас" : "Ethnographic Museum — Burgas"
            }
            fill
            sizes="(max-width:760px) 90vw, 45vw"
          />
        </div>
      </section>
      <section className="shell final-blue">
        <ScanLine size={36} />
        <h2>
          {bg ? "Твоята история започва тук." : "Your story starts here."}
        </h2>
        <p>
          {bg
            ? "Един QR код. Едно място. Следващото откритие."
            : "One QR code. One place. Your next discovery."}
        </p>
        <Link className="button secondary" href={`/${locale}/demo`}>
          {bg ? "Изпробвай QR демото" : "Try the QR demo"}
          <ArrowUpRight size={18} />
        </Link>
      </section>
    </div>
  );
}
