import {venuePhotoIdentities} from "@/data/venue-photo-identities";
import { NextResponse } from "next/server";
import { venues } from "@/data/hospitality";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type GoogleSearchResult = {
  places?: Array<{
    displayName?: { text?: string };
    photos?: Array<{
      name?: string;
      googleMapsUri?: string;
      authorAttributions?: Array<{ displayName?: string; uri?: string }>;
    }>;
    googleMapsUri?: string;
  }>;
};

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const venue = venues.find((entry) => entry.id === id);
  if (!venue) return noStoreJson({ error: "Venue not found" }, 404);

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return noStoreJson({ error: "Google Places photos are not configured" }, 503);

  try {
    const identity=venuePhotoIdentities[id];
    if(!identity)return noStoreJson({error:"This venue's Google Place identity has not been verified"},503);
    const response=await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(identity.placeId)}`,{cache:"no-store",signal:AbortSignal.timeout(8000),headers:{"X-Goog-Api-Key":apiKey,"X-Goog-FieldMask":"id,displayName,photos.name,photos.authorAttributions,photos.googleMapsUri,googleMapsUri"}});
    if(!response.ok)return noStoreJson({error:"Verified place could not be loaded"},502);
    const place=await response.json() as NonNullable<GoogleSearchResult["places"]>[number];
    const photo=place.photos?.[0];
    if(!photo?.name?.startsWith(`places/${identity.placeId}/photos/`)||!place.googleMapsUri?.startsWith("https://"))return noStoreJson({error:"No verified venue photo available"},404);
    const photoUrl = new URL(`https://places.googleapis.com/v1/${photo.name}/media`);
    photoUrl.searchParams.set("maxWidthPx", "1200");
    photoUrl.searchParams.set("skipHttpRedirect", "true");
    const photoResponse = await fetch(photoUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { "X-Goog-Api-Key": apiKey },
    });
    if (!photoResponse.ok) return noStoreJson({ error: "Google Places photo could not be loaded" }, 502);
    const photoData = await photoResponse.json() as { photoUri?: string };
    if (!photoData.photoUri || !photoData.photoUri.startsWith("https://")) return noStoreJson({ error: "Invalid photo response" }, 502);

    const authorAttributions = (photo.authorAttributions ?? []).flatMap((author) => author.displayName ? [{ displayName: author.displayName, ...(author.uri?.startsWith("https://") ? { uri: author.uri } : {}) }] : []);
    return noStoreJson({ photoUri: photoData.photoUri, googleMapsUri: photo.googleMapsUri?.startsWith("https://") ? photo.googleMapsUri : place.googleMapsUri, authorAttributions });
  } catch {
    return noStoreJson({ error: "Google Places photo service is temporarily unavailable" }, 502);
  }
}
