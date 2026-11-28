# Venue photography integration — 28 November 2026

The current 11 venues still need documentary photographs with established reuse permission, or verified Google Places identities and a configured server key. The Google Places key is not configured in the local environment inspected for this task. No paid Places request was made and no permission was inferred from a public gallery.

## Prepared implementation

- `src/data/venue-photos.json` is the reviewed-photo manifest. It is deliberately empty until actual photos and evidence exist.
- `src/lib/venue-photos.ts` validates each record, including venue identity, local path, creator, source, licence URL, verification date and permission evidence. Mismatched record keys and venue identities fail validation.
- `discoveryPlaces` reads these photos for homepage cards and their detail dialog.
- `GoogleVenuePhoto` prefers the same reviewed local photographs for the dining catalogue and venue detail page. Attribution and licence links remain visible. A local photo avoids an unnecessary Google request.
- Existing Google integration and explicitly illustrative fallback remain available.

A reviewed record has `venueId`, `path` under `/images/venues/`, `creator`, `sourceUrl`, `license`, `licenseUrl`, `attribution`, `verifiedAt` and `permissionEvidence`. No placeholder author or invented licence should be entered.

## Research references, not grants of permission

- Marrakesh Beach Club: https://disco.bg/ndbg/en/clubs/details/623 — keep distinct from the urban Bar Marrakesh.
- Ti Bar & Kitchen: https://ti-bar.com/bg/galeriya
- Neptun: https://www.neptunburgas.com/en/restaurant
- Fabric: https://fabric.bg and https://burgas.zavedenia.com/en/1280/Fabric-Club-Burgas
- DOCK 5: https://club.dock5.bg/en/galeria
- Rubik 84: https://disco.bg/ndbg/bg/clubs/details/689 — public directories disagree about the address, so do not guess a location/photo identity.
- Hashtag: https://www.facebook.com/HashtagSTUDIOBurgas and https://table-x.com/bg/venues/hashtagstudio-the-culture-club
- La Ferme: https://triagroup.bg/en/restaurants/la-ferme-steakhouse/
- NORMA: https://www.restaurant.bg/restoranti/burgas-restaurants-norma-restaurant-garden-burgas-5231
- The Old Pub: https://www.theoldpubburgas.com/
- Broadway: the existing Google Maps search reference remains; a reviewed official photo source is outstanding.

The user was asked to choose between actual Places photography (with separately approved costs), owner/photographer-permitted images, and clearly labelled licensed illustrative photography. No alternative has been silently published as a photograph of a real venue. This preparation is local and does not claim that venue photos were added to production.
