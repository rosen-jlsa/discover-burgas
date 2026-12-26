import { afterEach, describe, expect, it, vi } from "vitest";
import { landmarks, routes } from "@/data/landmarks";

vi.mock("server-only", () => ({}));
const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ getSupabaseReadClient: () => ({ from }) }));
import { loadNearbyLandmarks, loadRouteWithStops } from "@/lib/backend";
import { GET as getRoute } from "@/app/api/routes/[slug]/route";
import { NextRequest } from "next/server";

const rows = landmarks.filter(item => item.status === "PUBLISHED").map(item => ({
  ...item,
  official_url: item.officialUrl,
  opening_hours: item.openingHours,
  entry_fees: item.entryFees,
  last_verified_at: item.lastVerifiedAt,
}));
const routeRows = routes.map(route => ({ ...route, transport_mode: route.transportMode }));
function mockQueries(landmarkRows = rows) {
  vi.stubEnv("CONTENT_BACKEND", "supabase");
  from.mockImplementation((table: string) => {
    const result = { data: table === "landmarks" ? landmarkRows : routeRows, error: null };
    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue(result),
    };
    return builder;
  });
}

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("public catalogue query budget", () => {
  it("loads every ordered stop with exactly two queries", async () => {
    mockQueries();
    const route = routes.find(item => item.slug === "burgas-centre-stories")!;
    const response = await getRoute(new NextRequest(`http://localhost/api/routes/${route.slug}?locale=en`), { params: Promise.resolve({ slug: route.slug }) });
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.stops.map((stop: { landmark: { slug: string } }) => stop.landmark.slug)).toEqual(route.stops.map(stop => stop.landmarkSlug));
    expect(from.mock.calls.flat().sort()).toEqual(["cultural_routes", "landmarks"]);
  });
  it("does not return a route with an unpublished or missing stop", async () => {
    const route = routes[0];
    mockQueries(rows.filter(item => item.slug !== route.stops[0].landmarkSlug));
    expect(await loadRouteWithStops(route.slug)).toBeUndefined();
    expect(from).toHaveBeenCalledTimes(2);
  });
  it("resolves nearby places and origin in one query", async () => {
    mockQueries();
    const result = await loadNearbyLandmarks("archaeological-museum", 3, 5);
    expect(result.origin?.slug).toBe("archaeological-museum");
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every(item => item.item.slug !== result.origin?.slug && item.distanceKm <= 3)).toBe(true);
    expect(from).toHaveBeenCalledTimes(1);
  });
});
