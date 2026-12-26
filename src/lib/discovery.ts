import type {
  Landmark,
  Locale,
  ImageAsset,
  SourceReference,
} from "@/types/content";
import { venues } from "@/data/hospitality";
import { venuePhotosFor } from "@/lib/venue-photos";

export type DiscoverablePlace = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  kind: "place" | "venue";
  categories: string[];
  image?: string;
  images: ImageAsset[];
  href: string;
  navigation: string;
  source: string;
  sources: SourceReference[];
  credit?: string;
  date: string;
  area: string;
  seasonality: "UNKNOWN" | "SEASONAL";
  latitude: number | null;
  longitude: number | null;
};
export function discoveryPlaces(
  places: Landmark[],
  locale: Locale,
): DiscoverablePlace[] {
  return [
    ...places
      .filter((p) => p.status === "PUBLISHED")
      .map((p) => ({
        id: p.slug,
        slug: p.slug,
        name: p.translations[locale].name,
        summary: p.translations[locale].short,
        kind: "place" as const,
        categories: ["place", p.category],
        image: p.images[0]?.path,
        images: p.images,
        href: `/${locale}/places/${p.slug}`,
        navigation:
          p.latitude !== null && p.longitude !== null
            ? `https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.translations[locale].name)}`,
        source: p.sources[0].url,
        sources: p.sources,
        credit: p.images[0]?.attribution,
        date: p.lastVerifiedAt,
        area: p.municipality,
        seasonality: "UNKNOWN" as const,
        latitude: p.latitude,
        longitude: p.longitude,
      })),
    ...venues.map((v) => ({
      id: v.id,
      slug: v.id,
      name: v.name,
      summary: v[locale],
      kind: "venue" as const,
      categories: [...v.categories],
      image: venuePhotosFor(v.id)[0]?.path,
      images: venuePhotosFor(v.id),
      credit: venuePhotosFor(v.id)[0]?.attribution,
      href: `/${locale}/venues/${v.id}`,
      navigation: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.search)}`,
      source: v.url,
      sources: [
        { title: v.name, url: v.url, publisher: v.name, verifiedAt: v.checked },
      ],
      date: v.checked,
      area: locale === "bg" ? "Бургас" : "Burgas",
      seasonality: "UNKNOWN" as const,
      latitude: null,
      longitude: null,
    })),
  ];
}
