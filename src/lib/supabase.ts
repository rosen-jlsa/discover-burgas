import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

const urlSchema = z.string().url();
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  // Shared public catalogue cache, explicitly invalidated after publishing content.
  global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => {
    const headers=new Headers(init?.headers);
    headers.set("x-discover-burgas-content-version","performance-v1");
    return fetch(input, { ...init, headers, cache: "force-cache", next: { revalidate: 300, tags: ["public-catalogue"] } });
  } },
} as const;

function endpoint() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return value && urlSchema.safeParse(value).success ? value : undefined;
}
function readKey() { return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(); }
function adminKey() { return process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(); }

export function isSupabaseReadable() { return Boolean(endpoint() && readKey()); }
export function isSupabaseWritable() { return Boolean(endpoint() && adminKey()); }
export function getSupabaseReadClient({ fresh = false } = {}): SupabaseClient | null {
  const url = endpoint();
  const key = readKey();
  if (!url || !key) return null;
  return createClient(url, key, fresh ? {
    auth: options.auth,
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  } : options);
}
export function getSupabaseAdminClient(): SupabaseClient | null { const url = endpoint(); const key = adminKey(); return url && key ? createClient(url, key, {auth:options.auth,global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}}) : null; }
