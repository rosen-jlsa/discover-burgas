"use client";
import Link from "next/link";
import type { Locale } from "@/types/content";
export function SignActions({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const bg = locale === "bg";
  return (
    <div className="sign-actions">
      <button type="button" className="button" onClick={() => window.print()}>
        {bg ? "Отпечатай знака" : "Print the sign"}
      </button>
      <a
        className="button secondary"
        href={`/api/qr/${slug}?format=svg&download=1`}
        download={`${slug}-qr.svg`}
      >
        {bg ? "Изтегли QR (SVG)" : "Download QR (SVG)"}
      </a>
      <a
        className="button secondary"
        href={`/api/qr/${slug}?format=png&download=1`}
        download={`${slug}-qr.png`}
      >
        {bg ? "Изтегли QR (PNG)" : "Download QR (PNG)"}
      </a>
      <Link className="button secondary" href={`/${locale}/places/${slug}`}>
        {bg ? "Отвори историята" : "Open the story"}
      </Link>
    </div>
  );
}
