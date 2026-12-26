export function appBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_BASE_URL?.trim();
  const deployed = process.env.VERCEL_URL;
  // A preview must never inherit a localhost origin from a developer's env file.
  if (
    deployed &&
    (!configured ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configured))
  ) {
    return `https://${deployed}`;
  }
  return (configured || "http://localhost:3001").replace(/\/$/, "");
}

export function requestBaseUrl(request: Request) {
  return new URL(request.url).origin;
}

export function placeUrl(slug: string, base = appBaseUrl()) {
  return `${base.replace(/\/$/, "")}/places/${slug}`;
}
