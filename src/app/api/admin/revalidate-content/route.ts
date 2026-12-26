import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { apiError, noStore } from "@/lib/http";

export async function POST(request: Request) {
  const secret = process.env.CONTENT_REVALIDATION_SECRET?.trim();
  const authorization = request.headers.get("authorization") ?? "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!secret || !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))) {
    return apiError("Unauthorized", 401, "UNAUTHORIZED");
  }
  revalidateTag("public-catalogue", { expire: 0 });
  return NextResponse.json({ revalidated: true }, { headers: noStore });
}
