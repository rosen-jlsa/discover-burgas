"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "@/components/SafeImage";
import { useSearchParams } from "next/navigation";
import { directionsUrl } from "@/lib/geo";
import { useEffect, useMemo, useState, Suspense } from "react";
import { List, LocateFixed, Map as MapIcon, Search } from "lucide-react";
import type { Landmark, Locale } from "@/types/content";
import { categories } from "@/data/landmarks";
import { PlaceCard } from "./PlaceCard";

const MapCanvas = dynamic(() => import("./MapCanvas"), {
  ssr: false,
  loading: () => <div className="map-loading">Картата се зарежда…</div>,
});

function MapExplorerContent({
  items,
  locale,
  compact = false,
}: {
  items: Landmark[];
  locale: Locale;
  compact?: boolean;
}) {
  const search = useSearchParams();
  const [query, setQuery] = useState(compact ? "" : search.get("q") || "");
  const [category, setCategory] = useState(
    compact ? "" : search.get("category") || "",
  );
  const [area, setArea] = useState(compact ? "" : search.get("area") || "");
  const [interest, setInterest] = useState(
    compact ? "" : search.get("interest") || "",
  );
  const [scope, setScope] = useState<"all" | "city" | "region">(
    !compact && search.get("scope") === "city"
      ? "city"
      : !compact && search.get("scope") === "region"
        ? "region"
        : "all",
  );
  const [view, setView] = useState<"map" | "list">(
    !compact && search.get("view") === "list" ? "list" : "map",
  );
  const [selected, setSelected] = useState<string | undefined>(
    !compact ? search.get("place") || undefined : undefined,
  );
  const [user, setUser] = useState<[number, number]>();
  const [geoMessage, setGeoMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    if (compact) return;
    const url = new URL(location.href);
    for (const [key, value] of [
      ["q", query],
      ["category", category],
      ["area", area],
      ["interest", interest],
      ["scope", scope === "all" ? "" : scope],
      ["view", view === "map" ? "" : view],
      ["place", selected || ""],
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url);
  }, [query, category, area, interest, scope, view, selected, compact]);
  useEffect(() => {
    // Avoid losing the first outdoor tap on slower devices while the map hydrates.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);
  const areas = useMemo(
    () =>
      [...new Set(items.map((item) => item.area))].sort((a, b) =>
        a.localeCompare(b, locale),
      ),
    [items, locale],
  );
  const interests =
    locale === "bg"
      ? ["история", "археология", "архитектура", "музей", "морско", "събитие"]
      : [
          "history",
          "archaeology",
          "architecture",
          "museum",
          "maritime",
          "event",
        ];
  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const t = item.translations[locale];
        const hay = [
          t.name,
          t.short,
          t.description,
          ...t.keywords,
          item.area,
          item.municipality,
        ]
          .join(" ")
          .toLocaleLowerCase(locale);
        const inScope =
          scope === "all" ||
          (scope === "city" && item.municipality === "Бургас") ||
          (scope === "region" && item.municipality !== "Бургас");
        return (
          inScope &&
          (!query || hay.includes(query.toLocaleLowerCase(locale))) &&
          (!category || item.category === category) &&
          (!area || item.area === area) &&
          (!interest || hay.includes(interest.toLocaleLowerCase(locale)))
        );
      }),
    [items, locale, query, category, area, interest, scope],
  );
  const locate = () => {
    if (!navigator.geolocation)
      return setGeoMessage(
        locale === "bg"
          ? "Локацията не се поддържа."
          : "Location is not supported.",
      );
    const fallback = window.setTimeout(
      () =>
        setGeoMessage(
          locale === "bg"
            ? "Продължете с ръчното разглеждане."
            : "Continue browsing manually.",
        ),
      2500,
    );
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(fallback);
        setUser([pos.coords.latitude, pos.coords.longitude]);
        setGeoMessage(
          locale === "bg"
            ? "Показваме местата около вас."
            : "Showing places around you.",
        );
      },
      () => {
        window.clearTimeout(fallback);
        setGeoMessage(
          locale === "bg"
            ? "Продължете с ръчното разглеждане."
            : "Continue browsing manually.",
        );
      },
      { timeout: 2200 },
    );
  };
  return (
    <div className={`map-explorer ${compact ? "compact" : ""}`}>
      {!compact && (
        <div className="map-toolbar">
          <label className="search-box">
            <Search size={18} />
            <span className="sr-only">
              {locale === "bg" ? "Търси" : "Search"}
            </span>
            <input
              disabled={!hydrated}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value) setView("list");
              }}
              placeholder={
                locale === "bg"
                  ? "Търси място или история…"
                  : "Search a place or story…"
              }
            />
          </label>
          <button
            disabled={!hydrated}
            className="locate-button"
            onClick={locate}
          >
            <LocateFixed size={18} />
            {locale === "bg" ? "Около мен" : "Near me"}
          </button>
          <div className="view-toggle">
            <button
              disabled={!hydrated}
              className={view === "map" ? "active" : ""}
              onClick={() => setView("map")}
              aria-label={locale === "bg" ? "Карта" : "Map"}
            >
              <MapIcon size={18} />
            </button>
            <button
              disabled={!hydrated}
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
              aria-label={locale === "bg" ? "Списък" : "List"}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      )}
      {!compact && (
        <button
          className="map-mobile-filter-toggle"
          type="button"
          aria-expanded={filtersOpen}
          aria-controls="map-filter-panel"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          {locale === "bg" ? "Филтри" : "Filters"}{" "}
          <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
        </button>
      )}
      {!compact && (
        <div
          id="map-filter-panel"
          className="map-filter-panel"
          data-open={filtersOpen}
        >
          <div
            className="discovery-scope"
            aria-label={
              locale === "bg" ? "Географски обхват" : "Geographic scope"
            }
          >
            <button
              className={scope === "all" ? "active" : ""}
              onClick={() => setScope("all")}
            >
              {locale === "bg" ? "Всички места" : "All places"}
            </button>
            <button
              className={scope === "city" ? "active" : ""}
              onClick={() => setScope("city")}
            >
              {locale === "bg" ? "Бургас" : "Burgas"}
            </button>
            <button
              className={scope === "region" ? "active" : ""}
              onClick={() => setScope("region")}
            >
              {locale === "bg" ? "Около Бургас" : "Around Burgas"}
            </button>
          </div>
          <div className="filter-row">
            <button
              className={!category ? "active" : ""}
              onClick={() => setCategory("")}
            >
              {locale === "bg" ? "Всички" : "All"}
            </button>
            {categories.map((cat) => (
              <button
                className={category === cat.id ? "active" : ""}
                onClick={() => setCategory(cat.id)}
                key={cat.id}
              >
                {cat[locale]}
              </button>
            ))}
          </div>
          <div className="discovery-selects">
            <label>
              {locale === "bg" ? "Район" : "Area"}
              <select
                value={area}
                onChange={(event) => setArea(event.target.value)}
              >
                <option value="">
                  {locale === "bg" ? "Всички райони" : "All areas"}
                </option>
                {areas.map((value) => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {locale === "bg" ? "Интерес" : "Interest"}
              <select
                value={interest}
                onChange={(event) => setInterest(event.target.value)}
              >
                <option value="">
                  {locale === "bg" ? "Всички интереси" : "All interests"}
                </option>
                {interests.map((value) => (
                  <option value={value} key={value}>
                    {value[0].toLocaleUpperCase(locale) + value.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            {(query || category || area || interest || scope !== "all") && (
              <button
                className="clear-filters"
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                  setArea("");
                  setInterest("");
                  setScope("all");
                }}
              >
                {locale === "bg" ? "Изчисти филтрите" : "Clear filters"}
              </button>
            )}
          </div>
        </div>
      )}
      <p
        className={`geo-message ${geoMessage ? "" : "sr-only"}`}
        role="status"
        aria-live="polite"
      >
        {geoMessage}
      </p>
      {!compact && filtered.length === 0 && (
        <p>
          {locale === "bg"
            ? "Няма намерени места. Опитай друга дума или категория."
            : "No places found. Try another word or category."}
        </p>
      )}
      {view === "map" || compact ? (
        <div className="map-layout">
          <div className="map-panel">
            <MapCanvas
              items={filtered}
              locale={locale}
              selectedSlug={selected}
              userLocation={user}
              onSelect={(slug) => setSelected(slug)}
            />
          </div>
          {!compact && (
            <div className="map-results">
              <div className="results-head">
                <span>
                  {filtered.length} {locale === "bg" ? "места" : "places"}
                </span>
              </div>
              {filtered.map((item, i) => (
                <div key={item.slug}>
                  <button
                    className={`map-result ${selected === item.slug ? "active" : ""}`}
                    aria-expanded={selected === item.slug}
                    onClick={() => {
                      setSelected(item.slug);
                      setUser(undefined);
                    }}
                  >
                    <span className="map-result-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.images[0] && (
                      <span className="map-result-photo">
                        <Image
                          src={item.images[0].path}
                          alt=""
                          fill
                          sizes="72px"
                        />
                      </span>
                    )}
                    <div>
                      <strong>{item.translations[locale].name}</strong>
                      <small>{item.area}</small>
                    </div>
                  </button>
                  {selected === item.slug && (
                    <div className="map-selected-card">
                      {item.images[0] && (
                        <small className="map-photo-credit">
                          {item.images[0].creator} · {item.images[0].license}
                        </small>
                      )}
                      <Link
                        className="button"
                        href={`/${locale}/places/${item.slug}`}
                      >
                        {locale === "bg" ? "История" : "Story"}
                      </Link>
                      <a
                        className="button secondary"
                        href={directionsUrl(item)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {locale === "bg" ? "Навигация" : "Directions"}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="places-grid">
          {filtered.map((item, i) => (
            <PlaceCard
              item={item}
              locale={locale}
              index={i + 1}
              key={item.slug}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MapExplorer(props: {
  items: Landmark[];
  locale: Locale;
  compact?: boolean;
}) {
  return (
    <Suspense
      fallback={
        <div className="map-loading">
          {props.locale === "bg" ? "Картата се зарежда…" : "Loading the map…"}
        </div>
      }
    >
      <MapExplorerContent {...props} />
    </Suspense>
  );
}
