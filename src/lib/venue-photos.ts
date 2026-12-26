import { z } from "zod";
import manifest from "@/data/venue-photos.json";

const approvedVenuePhotoSchema = z.object({
  venueId: z.string().regex(/^[a-z0-9-]+$/),
  path: z.string().startsWith("/images/venues/"),
  creator: z.string().min(1),
  sourceUrl: z.string().url(),
  license: z.string().min(1),
  licenseUrl: z.string().url(),
  attribution: z.string().min(1),
  verifiedAt: z.string().date(),
  permissionEvidence: z.string().min(5),
});
const approved = z.record(z.string(), z.array(approvedVenuePhotoSchema)).parse(manifest);
for (const [id, photos] of Object.entries(approved)) {
  if (photos.some(photo => photo.venueId !== id)) throw new Error(`Venue photo identity mismatch: ${id}`);
}

/** Only reviewed documentary photographs belong here; a search result is not permission. */
export function venuePhotosFor(id: string) {
  return approved[id] || [];
}
