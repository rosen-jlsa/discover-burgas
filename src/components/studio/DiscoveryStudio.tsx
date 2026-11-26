"use client";
import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { discoveryPlaces, type DiscoverablePlace } from "@/lib/discovery";
import { LanguageLink } from "@/components/LanguageLink";
import { SpatialLibrary } from "./SpatialLibrary";
import type { Landmark, Locale } from "@/types/content";
import "./studio.css";
import "./studio-motion.css";

import { ScrollBook } from "./ScrollBook";
import "./studio-book.css";
import { useStudioMotion } from "./useStudioMotion";

type Volume = DiscoverablePlace;
export function DiscoveryStudio({
  locale,
  places,
  initialQuery = "",
  initialFilter = "all",
}: {
  locale: Locale;
  places: Landmark[];
  initialQuery?: string;
  initialFilter?: string;
}) {
  const bg = locale === "bg",
    root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(false),
    [query, setQuery] = useState(initialQuery),
    [filter, setFilter] = useState(initialFilter),
    [selected, setSelected] = useState<Volume | null>(null);
  const volumes = useMemo(
    () => discoveryPlaces(places, locale),
    [places, locale],
  );
  const filtered = volumes.filter(
    (v) =>
      (filter === "all" || v.categories.includes(filter)) &&
      `${v.name} ${v.summary} ${v.area}`
        .toLocaleLowerCase(locale)
        .includes(query.trim().toLocaleLowerCase(locale)),
  );
  const [motionPaused, setMotionPaused] = useState(false);
  useStudioMotion(root, motionPaused);

  useEffect(() => {
    if (!selected) return;
    const d = dialog.current;
    d?.showModal();
    return () => {
      d?.close();
    };
  }, [selected]);
  useEffect(() => {
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (filter !== "all") url.searchParams.set("collection", filter);
    else url.searchParams.delete("collection");
    history.replaceState(null, "", url);
  }, [query, filter]);
  const open = (v: Volume) => {
    setSelected(v);
  };
  const first =
    places.find((p) => p.slug === "st-anastasia-island") || places[0];
  return (
    <div className="discovery-studio" ref={root}>
      <a className="ds-skip" href="#ds-library">
        {bg ? "Към местата" : "Skip to places"}
      </a>
      <header className="ds-header">
        <Link href={`/${locale}/preview`} className="ds-brand">
          Discover Burgas
          <br />
          <span>
            {bg ? "Всяко място има история." : "Every place has a story."}
          </span>
        </Link>
        <span className="ds-header-note">Culture_discovery</span>
        <nav aria-label={bg ? "Основна навигация" : "Main navigation"}>
          <a href="#ds-start">{bg ? "Начало" : "Home"}</a>
          <a href="#ds-library">{bg ? "Места" : "Places"}</a>
          <Link href={`/${locale}/map`}>{bg ? "Карта" : "Map"}</Link>
        </nav>
        <span className="ds-header-note">Black_sea_explorer</span>
        <Suspense>
          <LanguageLink locale={locale} className="ds-language" />
        </Suspense>
      </header>
      <button
        className="ds-motion-toggle"
        type="button"
        aria-pressed={!motionPaused}
        onClick={() => setMotionPaused(!motionPaused)}
      >
        {motionPaused
          ? bg
            ? "▶ Пусни анимациите"
            : "▶ Play animations"
          : bg
            ? "Ⅱ Спри анимациите"
            : "Ⅱ Pause animations"}
      </button>
      <main>
        <section
          id="ds-start"
          className="ds-opening"
          data-motion-track
          data-motion-pin
        >
          <div className="ds-opening-stage">
            <div className="ds-flight" aria-hidden="true">
              <span>✦</span>
              <span>◎</span>
              <span>↗</span>
            </div>
            <p className="ds-intro">
              {bg
                ? "Градът не е просто точка на картата. Той е история, която продължава. Открий културните места на Бургас, отвори тяхната история и избери накъде да продължиш."
                : "A city is more than a point on the map. It is a story still unfolding. Discover the cultural places of Burgas, open their stories and choose where to go next."}
            </p>
            <ScrollBook places={places} locale={locale} />
            <div className="ds-stamp">
              <span>© DISCOVER BURGAS</span>
              <p>
                {bg
                  ? "Истории, места и следваща спирка. Директно в браузъра."
                  : "Stories, places and your next stop. Right in your browser."}
              </p>
              <span>
                {places.length} {bg ? "места" : "places"}
              </span>
            </div>
            <a className="ds-scroll" href="#ds-manifesto">
              ↓<span>{bg ? "Продължи надолу" : "Please scroll down"}</span>
            </a>
          </div>
        </section>
        <section className="ds-manifesto" id="ds-manifesto" data-motion-track>
          <p>
            {bg
              ? "Не подминавай.\nПогледни отново.\nВсяко място\nразказва история."
              : "Don't just pass by.\nLook again.\nEvery place\nhas a story."}
          </p>
          <span className="ds-orbit" aria-hidden="true">
            ◎
          </span>
          <div>
            {bg
              ? "Морето е само началото. Между улиците, музеите и срещите живее другият Бургас."
              : "The sea is only the beginning. Between the streets, museums and encounters lives another Burgas."}
          </div>
        </section>
        <section className="ds-chapters" data-motion-track data-motion-pin>
          <div className="ds-chapters-stage">
            <div className="ds-chapters-rail">
              <section className="ds-editorial">
                <div>
                  <small>{bg ? "(1) Откривателство" : "(1) Discovery"}</small>
                  <h2>{bg ? "Отвори града." : "Open the city."}</h2>
                  <p>
                    {bg
                      ? "Всяка забележителност е отделен том. Избери корица, отвори историята и виж къде се намира следващото ти откритие."
                      : "Every landmark is a volume of its own. Choose a cover, open its story and find your next discovery."}
                  </p>
                  <Link href={`/${locale}/map`}>
                    {bg
                      ? "Разгледай интерактивната карта"
                      : "Explore the interactive map"}{" "}
                    ↗
                  </Link>
                </div>
                <div className="ds-oval">
                  {first?.images[0] && (
                    <Image
                      src={first.images[0].path}
                      fill
                      sizes="(max-width: 700px) 90vw, 45vw"
                      alt={first.translations[locale].name}
                    />
                  )}
                  <span aria-hidden="true">
                    Discover / Burgas / Discover / Burgas /
                  </span>
                </div>
              </section>
              <section className="ds-editorial ds-chapter-story">
                <div>
                  <small>{bg ? "(2) История" : "(2) Story"}</small>
                  <h2>
                    {bg ? "Погледни\nпо-отблизо." : "Look\na little closer."}
                  </h2>
                  <p>
                    {bg
                      ? "Зад всяка фасада има хора, идеи и време. Прочети историята, провери източниците и виж града с други очи."
                      : "Behind every facade are people, ideas and time. Read the story, check the sources and see the city through new eyes."}
                  </p>
                  <Link href={`/${locale}/places/archaeological-museum`}>
                    {bg ? "Отвори историята на музея" : "Open the museum story"}{" "}
                    ↗
                  </Link>
                </div>
                <div className="ds-chapter-word" aria-hidden="true">
                  {bg ? "ПАМЕТ" : "MEMORY"}
                  <span>✦</span>
                </div>
              </section>
              <section className="ds-editorial ds-chapter-next">
                <div>
                  <small>{bg ? "(3) Следваща спирка" : "(3) Next stop"}</small>
                  <h2>
                    {bg ? "Продължи\nс любопитство." : "Keep\nyour curiosity."}
                  </h2>
                  <p>
                    {bg
                      ? "Карта, близки места и маршрут. Избери следващата спирка и отвори навигацията, която използваш всеки ден."
                      : "A map, nearby places and a route. Choose your next stop and open the navigation app you use every day."}
                  </p>
                  <Link href={`/${locale}/routes/burgas-centre-stories`}>
                    {bg
                      ? "Последвай културния маршрут"
                      : "Follow the cultural route"}{" "}
                    ↗
                  </Link>
                </div>
                <div className="ds-route-sculpture" aria-hidden="true">
                  <span>◎</span>
                  <span>↗</span>
                  <span>◎</span>
                </div>
              </section>
            </div>
            <div className="ds-chapter-progress" aria-hidden="true">
              <span />
            </div>
          </div>
        </section>
        <section className="ds-panorama" data-motion-track>
          <div className="ds-panorama-frame">
            {first?.images[0] && (
              <Image
                src={first.images[0].path}
                fill
                sizes="100vw"
                alt={first.translations[locale].name}
              />
            )}
            <div>
              <small>DISCOVER BURGAS</small>
              <h2>
                {bg
                  ? "МОРЕТО Е\nСАМО НАЧАЛОТО."
                  : "THE SEA IS\nONLY THE BEGINNING."}
              </h2>
            </div>
          </div>
        </section>
        <div className="ds-ticker" aria-hidden="true">
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                {bg
                  ? "МОРЕ ✦ КУЛТУРА ◎ ИСТОРИИ ↗ БУРГАС "
                  : "SEA ✦ CULTURE ◎ STORIES ↗ BURGAS "}
              </span>
            ))}
          </div>
        </div>
        <section
          id="ds-library"
          className="ds-library"
          data-motion-track
          aria-labelledby="ds-library-title"
          data-paused={paused}
        >
          <div className="ds-library-heading">
            <div>
              <small>
                {bg ? "(2) Библиотека на местата" : "(2) A library of places"}
              </small>
              <h2 id="ds-library-title">
                {bg
                  ? "Коя история\nще отвориш?"
                  : "Which story\nwill you open?"}
              </h2>
            </div>
            <p>
              {bg
                ? "Забележителности и заведения от текущата колекция. Не е пълен регистър на всички обекти в областта."
                : "Landmarks and venues in our current collection. This is not an exhaustive regional directory."}
            </p>
          </div>
          <div className="ds-controls">
            <label className="library-search">
              <span>
                {bg
                  ? "Потърси следващото откритие"
                  : "Find your next discovery"}
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  bg ? "Място, история, вкус…" : "A place, a story, a taste…"
                }
              />
            </label>
            <details className="library-filters">
              <summary>
                {bg ? "Колекция" : "Collection"}{" "}
                <span>
                  {
                    (
                      {
                        all: bg ? "Всички" : "All",
                        place: bg ? "Културни места" : "Culture",
                        dinner: bg ? "Ресторанти" : "Restaurants",
                        coffee: bg ? "Кафе" : "Coffee",
                        nightlife: bg ? "Нощни клубове" : "Nightclubs",
                        summer: bg ? "Летни барове" : "Summer bars",
                      } as Record<string, string>
                    )[filter]
                  }{" "}
                  ▾
                </span>
              </summary>
              <div role="group" aria-label={bg ? "Колекция" : "Collection"}>
                {[
                  ["all", "Всички", "All"],
                  ["place", "Културни места", "Cultural places"],
                  ["dinner", "Ресторанти", "Restaurants"],
                  ["coffee", "Кафе", "Coffee"],
                  ["nightlife", "Нощни клубове", "Nightclubs"],
                  ["summer", "Летни барове", "Summer bars"],
                ].map(([id, b, e]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filter === id}
                    onClick={(event) => {
                      setFilter(id);
                      const panel = event.currentTarget.closest("details");
                      if (panel) {
                        panel.open = false;
                        panel.querySelector("summary")?.focus();
                      }
                    }}
                  >
                    {bg ? b : e}
                  </button>
                ))}
                {(query || filter !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    {bg ? "Изчисти" : "Clear"}
                  </button>
                )}
              </div>
            </details>
          </div>
          <div className="library-motion">
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-pressed={paused}
            >
              {paused
                ? bg
                  ? "Пусни движението"
                  : "Resume motion"
                : bg
                  ? "Спри движението"
                  : "Pause motion"}
            </button>
            <span>
              {bg
                ? "Спира при взаимодействие. Избери книга, за да я отвориш."
                : "Pauses when you interact. Choose a book to open it."}
            </span>
          </div>
          <p className="ds-count" role="status">
            {filtered.length}{" "}
            {bg
              ? filtered.length === 1
                ? "книга • Избери корица, за да отвориш информацията"
                : "книги • Избери корица, за да отвориш информацията"
              : "books • Choose a cover to open its information"}
          </p>
          <SpatialLibrary
            items={filtered}
            locale={locale}
            paused={paused || motionPaused}
            onOpen={open}
            selectedId={selected?.id}
          />
        </section>
        <section className="ds-qr" data-motion-track>
          <small>
            {bg
              ? "(3) От страницата към улицата"
              : "(3) From the page to the street"}
          </small>
          <div>
            <h2>
              {bg ? "Един знак.\nЦяла история." : "One sign.\nA whole story."}
            </h2>
            <div>
              <p>
                {bg
                  ? "Сканирай истинския QR код с телефона си. Той отваря страницата на Археологическия музей — история, карта и следваща спирка."
                  : "Scan the real QR with your phone. It opens the Archaeological Museum page: its story, map and next destination."}
              </p>
              <Link href={`/${locale}/demo/sign/archaeological-museum`}>
                {bg ? "Отвори табелата за печат" : "Open the printable sign"} ↗
              </Link>
              <small>
                {bg
                  ? "Демонстрационно предложение. Табелата не е представена като инсталирана."
                  : "Demonstration proposal. The sign is not presented as installed."}
              </small>
            </div>
            <Image
              src="/api/qr/archaeological-museum?format=svg"
              width={220}
              height={220}
              unoptimized
              alt={
                bg
                  ? "QR код към Археологическия музей"
                  : "QR code to the Archaeological Museum"
              }
            />
          </div>
        </section>
        <footer className="ds-footer" data-motion-track>
          <p>
            {bg ? "СЛЕДВАЩАТА\nИСТОРИЯ Е ТВОЯ." : "THE NEXT\nSTORY IS YOURS."}
          </p>
          <div>
            <Link href={`/${locale}/map`}>{bg ? "Карта" : "Map"} ↗</Link>
            <Link href={`/${locale}/routes/burgas-centre-stories`}>
              {bg ? "Културен маршрут" : "Cultural route"} ↗
            </Link>
            <Link href={`/${locale}/beta`}>Aevo beta ↗</Link>
            <Link href={`/${locale}/sources`}>
              {bg ? "Източници и снимки" : "Sources and photos"} ↗
            </Link>
            <span>
              © Discover Burgas /{" "}
              {bg ? "Експериментален дизайн" : "Experimental design"}
            </span>
          </div>
        </footer>
      </main>
      <dialog
        ref={dialog}
        className="ds-dialog"
        aria-labelledby="ds-dialog-title"
        onClose={() => {
          setSelected(null);
          requestAnimationFrame(() =>
            root.current
              ?.querySelector<HTMLButtonElement>(".spatial-open")
              ?.focus(),
          );
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {selected && (
          <>
            <button
              className="ds-close"
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={bg ? "Затвори" : "Close"}
            >
              ×
            </button>
            <div className="ds-dialog-body">
              {selected.image && (
                <div className="ds-dialog-photo">
                  <Image
                    src={selected.image}
                    fill
                    sizes="(max-width: 700px) 90vw, 600px"
                    alt={selected.name}
                  />
                </div>
              )}
              <small>
                {selected.kind === "place"
                  ? bg
                    ? "Забележителност"
                    : "Landmark"
                  : bg
                    ? "Заведение"
                    : "Venue"}{" "}
                / {selected.area}
              </small>
              <h2 id="ds-dialog-title">{selected.name}</h2>
              <p>{selected.summary}</p>
              <div className="ds-dialog-actions">
                <Link href={selected.href}>
                  {selected.kind === "place"
                    ? bg
                      ? "Прочети историята"
                      : "Read the story"
                    : bg
                      ? "Виж заведението"
                      : "Explore this venue"}{" "}
                  ↗
                </Link>
                <a href={selected.navigation} target="_blank" rel="noreferrer">
                  {bg ? "Навигация" : "Directions"} ↗
                </a>
                <a href={selected.source} target="_blank" rel="noreferrer">
                  {bg ? "Източник" : "Source"} ↗
                </a>
              </div>
              <small>
                {bg ? "Проверка на записа" : "Record checked"}: {selected.date}
              </small>
              {selected.credit && <small>{selected.credit}</small>}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
