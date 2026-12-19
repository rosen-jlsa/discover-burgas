/** Vercel production must never silently use the demo data or in-memory writes. */
export function requiresSupabase(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL_ENV === "production" || env.CONTENT_BACKEND === "supabase";
}

export function assertProductionConfig(env: Record<string, string | undefined> = process.env) {
  if (env.VERCEL_ENV !== "production") return;
  const missing = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "ADMIN_DASHBOARD_TOKEN", "REPORT_RATE_LIMIT_SECRET", "NEXT_PUBLIC_APP_BASE_URL"].filter(key => !env[key]?.trim());
  if (env.CONTENT_BACKEND !== "supabase") missing.push("CONTENT_BACKEND=supabase");
  let validOrigin = false;
  try {
    const url = new URL(env.NEXT_PUBLIC_APP_BASE_URL ?? "");
    validOrigin = url.protocol === "https:" && url.hostname !== "localhost" && url.origin === env.NEXT_PUBLIC_APP_BASE_URL;
  } catch { /* missing or malformed origin */ }
  if (!validOrigin) missing.push("NEXT_PUBLIC_APP_BASE_URL (HTTPS origin)");
  if (missing.length) throw new Error("Invalid production configuration: " + missing.join(", "));
}
