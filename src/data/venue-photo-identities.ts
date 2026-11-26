/** Populate only after a person/source confirms the exact Google Place ID.
 * No text-search guess may select photographs for a different business. */
export const venuePhotoIdentities: Record<
  string,
  { placeId: string; verifiedAt: string } | undefined
> = {};

export const venueResearch = [
  {
    slug: "sol-bar-grill",
    name: "SOL Bar & Grill",
    status: "DRAFT",
    source: "https://table-x.com/bg/venues/sol-bar-grill",
    reason:
      "Primary identity and reusable photo rights still need confirmation.",
  },
  {
    slug: "nargos-shisha-bar",
    name: "Nargos Shisha Bar",
    status: "DRAFT",
    source: "https://nargosburgas.bg/",
    reason:
      "Official website could not be reached. Current identity/status and image rights are unconfirmed.",
  },
  {
    slug: "boho-beach-bar",
    name: "BOHO Beach Bar",
    status: "DRAFT",
    source:
      "https://www.live.bar.bg/eng/barove/bars-burgas-barove-burgas-boho-beach-bar-burgas-659",
    reason:
      "Conflicting North/South Beach listings; resolve before publishing coordinates or photos.",
  },
] as const;
