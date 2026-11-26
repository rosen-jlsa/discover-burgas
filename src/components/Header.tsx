"use client";

import Link from "next/link";
import { Suspense } from "react";
import { LanguageLink } from "./LanguageLink";
import { Compass, Menu } from "lucide-react";
import type { Locale } from "@/types/content";
import { copy } from "@/lib/ui";

export function Header({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link
          className="brand"
          href={`/${locale}/preview`}
          aria-label={
            locale === "bg"
              ? "Открий Бургас — начало"
              : "Discover Burgas — home"
          }
        >
          <span className="brand-mark">
            <Compass size={24} />
          </span>
          <span>
            {locale === "bg" ? "ОТКРИЙ" : "DISCOVER"}
            <br />
            <b>{locale === "bg" ? "БУРГАС" : "BURGAS"}</b>
          </span>
        </Link>
        <nav
          className="desktop-nav"
          aria-label={
            locale === "bg" ? "Основна навигация" : "Primary navigation"
          }
        >
          <Link href={`/${locale}/preview`}>{t.navHome}</Link>
          <Link href={`/${locale}/map`}>{t.navMap}</Link>
          <Link href={`/${locale}/routes/burgas-centre-stories`}>
            {t.navRoute}
          </Link>
          <Link href={`/${locale}/eat`}>
            {locale === "bg" ? "Хапване" : "Dining"}
          </Link>
          <Link href={`/${locale}/stay`}>
            {locale === "bg" ? "Нощувки" : "Stays"}
          </Link>
          <Link href={`/${locale}/story`}>
            {locale === "bg" ? "История" : "Story"}
          </Link>
          <Link href={`/${locale}/demo`}>{t.navDemo}</Link>
        </nav>
        <div className="header-actions">
          <Suspense>
            <LanguageLink locale={locale} />
          </Suspense>
          <details className="mobile-menu">
            <summary aria-label={locale === "bg" ? "Отвори меню" : "Open menu"}>
              <Menu />
            </summary>
            <nav>
              <Link href={`/${locale}/preview`}>{t.navHome}</Link>
              <Link href={`/${locale}/map`}>{t.navMap}</Link>
              <Link href={`/${locale}/story`}>
                {locale === "bg" ? "История" : "Story"}
              </Link>
              <Link href={`/${locale}/routes/burgas-centre-stories`}>
                {t.navRoute}
              </Link>
              <Link href={`/${locale}/eat`}>
                {locale === "bg" ? "Хапване" : "Dining"}
              </Link>
              <Link href={`/${locale}/stay`}>
                {locale === "bg" ? "Нощувки" : "Stays"}
              </Link>
              <Link href={`/${locale}/demo`}>{t.navDemo}</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
