import { describe, it, expect } from "vitest";
import { assertProductionConfig, requiresSupabase } from "./production-config";

const valid = { VERCEL_ENV: "production", CONTENT_BACKEND: "supabase", NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "public-test", SUPABASE_SECRET_KEY: "server-test", ADMIN_DASHBOARD_TOKEN: "admin-test", REPORT_RATE_LIMIT_SECRET: "rate-test", NEXT_PUBLIC_APP_BASE_URL: "https://example.invalid" };

describe("production configuration", () => {
  it("fails closed even with missing or manifest mode on Vercel production", () => {
    expect(requiresSupabase({ VERCEL_ENV: "production" })).toBe(true);
    expect(() => assertProductionConfig({ ...valid, CONTENT_BACKEND: "manifest" })).toThrow(/CONTENT_BACKEND/);
  });
  it("requires all server values and an HTTPS origin", () => {
    expect(() => assertProductionConfig({ ...valid, SUPABASE_SECRET_KEY: "" })).toThrow(/SUPABASE_SECRET_KEY/);
    expect(() => assertProductionConfig({ ...valid, NEXT_PUBLIC_APP_BASE_URL: "http://localhost:3000" })).toThrow(/HTTPS/);
    expect(() => assertProductionConfig(valid)).not.toThrow();
  });
  it("keeps local and preview demo tests deterministic", () => {
    expect(requiresSupabase({ VERCEL_ENV: "preview", CONTENT_BACKEND: "manifest" })).toBe(false);
    expect(() => assertProductionConfig({ CONTENT_BACKEND: "manifest" })).not.toThrow();
  });
});
