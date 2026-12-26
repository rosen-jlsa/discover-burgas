"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Coffee, Utensils, Wine } from "lucide-react";
import type { Locale } from "@/types/content";
import { mapsSearch } from "@/data/hospitality";
import Image from "@/components/SafeImage";
import { venuePhotosFor } from "@/lib/venue-photos";

type PhotoData = {
  photoUri: string;
  googleMapsUri: string;
  authorAttributions: { displayName: string; uri?: string }[];
};
type Props = {
  venueId: string;
  venueName: string;
  query: string;
  locale: Locale;
  kind: "nightlife" | "coffee" | "dining";
  enabled: boolean;
};

export function GoogleVenuePhoto({
  venueId,
  venueName,
  query,
  locale,
  kind,
  enabled,
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<(PhotoData & { venueId: string }) | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const requested = useRef<string | null>(null);
  const bg = locale === "bg";
  const Icon =
    kind === "nightlife" ? Wine : kind === "coffee" ? Coffee : Utensils;

  useEffect(() => {
    if (venuePhotosFor(venueId).length || !enabled || requested.current === venueId || !container.current) return;
    const element = container.current;
    let active = true;
    const load = async () => {
      requested.current = venueId;
      try {
        const response = await fetch(
          `/api/venues/${encodeURIComponent(venueId)}/photo`,
          { cache: "no-store" },
        );
        if (!response.ok) return;
        const data = (await response.json()) as PhotoData;
        if (active && data.photoUri) setPhoto({ ...data, venueId });
      } catch {
        /* Branded fallback stays available when Google Places is not configured. */
      }
    };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            void load();
            observer.disconnect();
          }
        },
        { rootMargin: "240px" },
      );
      observer.observe(element);
      return () => {
        active = false;
        observer.disconnect();
      };
    }
    void load();
    return () => {
      active = false;
    };
  }, [venueId, enabled]);

  const licensed = venuePhotosFor(venueId)[0];
  if (licensed) return <div className={`google-venue-photo ${kind}`}>
    <Image src={licensed.path} alt={venueName} fill sizes="(max-width:700px) 90vw, 600px" />
    <a className="google-photo-credit" href={licensed.sourceUrl} target="_blank" rel="noreferrer">{licensed.attribution}<ArrowUpRight size={13} /></a>
    <div className="google-photo-authors"><a className="google-photo-author" href={licensed.licenseUrl} target="_blank" rel="noreferrer">{licensed.license}</a></div>
  </div>;
  return (
    <div ref={container} className={`google-venue-photo ${kind}`}>
      {photo?.venueId === venueId ? (
        <>
          {/* Google Places photo URLs are transient; use a plain img and do not cache the Places response. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.photoUri}
            alt={
              bg
                ? `Снимка на ${venueName} от Google Maps`
                : `Photo of ${venueName} from Google Maps`
            }
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setPhoto(null)}
          />
          {loaded && (
            <a
              className="google-photo-credit"
              href={photo.googleMapsUri || mapsSearch(query)}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                {photo.authorAttributions.length
                  ? `${bg ? "Снимка:" : "Photo:"} ${photo.authorAttributions.map((author) => author.displayName).join(", ")}`
                  : bg
                    ? "Снимка от Google Maps"
                    : "Photo from Google Maps"}
              </span>
              <ArrowUpRight size={13} />
            </a>
          )}
          {loaded && (
            <div className="google-photo-authors">
              {photo.authorAttributions
                .filter((author) => author.uri)
                .map((author, index) => (
                  <a
                    key={`${author.uri}-${index}`}
                    className="google-photo-author"
                    href={author.uri}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {author.displayName}
                  </a>
                ))}
            </div>
          )}
        </>
      ) : (
        <div
          className="venue-photo-fallback"
          aria-label={
            bg
              ? `Илюстративна корица на ${venueName}; фотографията не е потвърдена`
              : `Illustrative cover for ${venueName}; photography has not been confirmed`
          }
        >
          <div className="fallback-orbit orbit-one" />
          <div className="fallback-orbit orbit-two" />
          <span className="fallback-stamp">BURGAS / TASTE</span>
          <Icon size={78} strokeWidth={1.1} />
          <small>{bg ? "ИЛЮСТРАТИВНА КОРИЦА" : "ILLUSTRATIVE COVER"}</small>
        </div>
      )}
    </div>
  );
}
