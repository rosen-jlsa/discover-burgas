"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, Menu } from "lucide-react";
import { LanguageLink } from "./LanguageLink";
import type { Locale } from "@/types/content";

export function Header({
  locale,
  studio = false,
}: {
  locale: Locale;
  studio?: boolean;
}) {
  const bg = locale === "bg",
    path = usePathname();
  const links = [
    ["preview", bg ? "Начало" : "Home"],
    ["map", bg ? "Карта" : "Map"],
    ["routes/burgas-centre-stories", bg ? "Маршрут" : "Route"],
    ["eat", bg ? "Хапване" : "Dining"],
    ["stay", bg ? "Нощувки" : "Stays"],
    ["story", bg ? "История" : "Story"],
    ["demo", bg ? "Демо" : "Demo"],
  ];
  return (
    <header
      className={`${studio ? "ds-header" : "site-header"} experience-header`}
    >
      <Link
        className="experience-brand brand"
        href={`/${locale}/preview`}
        title={bg ? "Към началото" : "Go to home"}
      >
        <strong>
          {bg ? "Открий Бургас" : "Discover Burgas"}
          <span className="experience-brand-dot" aria-hidden="true">
            .
          </span>
        </strong>
        <span aria-hidden="true">
          {bg ? "Всяко място има история." : "Every place has a story."}
        </span>
      </Link>
      <nav
        className="experience-primary"
        aria-label={bg ? "Основна навигация" : "Primary navigation"}
      >
        <Link
          href={`/${locale}/preview`}
          aria-current={path.endsWith("/preview") ? "page" : undefined}
        >
          {bg ? "Начало" : "Home"}
        </Link>
        <Link href={`/${locale}/preview#ds-library`}>
          {bg ? "Места" : "Places"}
        </Link>
        <Link
          href={`/${locale}/map`}
          aria-current={path.endsWith("/map") ? "page" : undefined}
        >
          {bg ? "Карта" : "Map"}
        </Link>
      </nav>
      <div className="experience-header-actions">
        <Suspense>
          <LanguageLink locale={locale} className="experience-language" />
        </Suspense>
        <details
          className="experience-menu"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label={bg ? "Отвори меню" : "Open menu"}>
            <Menu size={20} />
          </summary>
          <nav
            aria-label={bg ? "Всички раздели" : "All sections"}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a"))
                event.currentTarget.closest("details")!.open = false;
            }}
          >
            {links.map(([slug, label]) => (
              <Link
                key={slug}
                href={`/${locale}/${slug}`}
                aria-current={
                  path === `/${locale}/${slug}` ? "page" : undefined
                }
              >
                {label}
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
