"use client";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import type { Locale } from "@/types/content";

export function LanguageLink({
  locale,
  className = "language",
}: {
  locale: Locale;
  className?: string;
}) {
  const router = useRouter(),
    pathname = usePathname(),
    search = useSearchParams(),
    other = locale === "bg" ? "en" : "bg";
  const path = pathname.replace(/^\/(bg|en)(?=\/|$)/, `/${other}`);
  return (
    <Link
      className={className}
      href={`${path}${search.size ? `?${search}` : ""}`}
      hrefLang={other}
      aria-label={
        locale === "bg"
          ? "EN — Switch to English"
          : "BG — Превключи на български"
      }
      onClick={(event) => {
        document.cookie = `locale=${other}; Path=/; Max-Age=31536000; SameSite=Lax`;
        if (location.hash) {
          event.preventDefault();
          router.push(`${path}${location.search}${location.hash}`);
        }
      }}
    >
      {other.toUpperCase()} <span aria-hidden="true">↗</span>
    </Link>
  );
}
