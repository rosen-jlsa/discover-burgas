import { describe, it, expect } from "vitest";
import { discoveryPlaces } from "./discovery";
import { landmarks } from "@/data/landmarks";
import { venues } from "@/data/hospitality";
describe("discovery presentation records", () => {
  it("excludes unpublished landmark records", () => {
    const draft = { ...landmarks[0], status: "DRAFT" as const };
    expect(
      discoveryPlaces([draft], "en").every((p) => p.kind === "venue"),
    ).toBe(true);
  });
  it("keeps actual navigation, stable detail links and source attribution in both languages", () => {
    for (const locale of ["bg", "en"] as const) {
      const records = discoveryPlaces(landmarks, locale);
      expect(records.length).toBe(
        landmarks.filter((p) => p.status === "PUBLISHED").length +
          venues.length,
      );
      for (const record of records) {
        expect(record.href.startsWith(`/${locale}/`)).toBe(true);
        expect(record.sources.length).toBeGreaterThan(0);
        expect(
          record.navigation.startsWith("https://www.google.com/maps/"),
        ).toBe(true);
      }
    }
  });
  it("does not invent venue coordinates, photos or year-round operation", () => {
    const records = discoveryPlaces([], "bg");
    for (const record of records) {
      expect(record.latitude).toBeNull();
      expect(record.longitude).toBeNull();
      expect(record.images).toEqual([]);
    }
    expect(
      records.find((p) => p.slug === "marrakesh-beach-club")?.seasonality,
    ).toBe("UNKNOWN");
  });
});
