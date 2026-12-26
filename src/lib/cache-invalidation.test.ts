import { afterEach, expect, it, vi } from "vitest";
const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag }));
import { POST } from "@/app/api/admin/revalidate-content/route";
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

it("rejects unauthorized invalidation and expires tagged data on an authenticated edit", async () => {
  vi.stubEnv("CONTENT_REVALIDATION_SECRET", "test-local-only-secret");
  const url = "http://localhost/api/admin/revalidate-content";
  expect((await POST(new Request(url, { method: "POST" }))).status).toBe(401);
  expect(revalidateTag).not.toHaveBeenCalled();
  expect((await POST(new Request(url, { method: "POST", headers: { authorization: "Bearer test-local-only-secret" } }))).status).toBe(200);
  expect(revalidateTag).toHaveBeenCalledExactlyOnceWith("public-catalogue", { expire: 0 });
});
