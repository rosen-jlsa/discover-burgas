import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/types/content";
export function Footer({
  locale,
  studio = false,
}: {
  locale: Locale;
  studio?: boolean;
}) {
  const bg = locale === "bg";
  return (
    <footer className={`${studio ? "" : "footer "}experience-footer`}>
      <div className="experience-footer-invite">
        <p>{bg ? "СЛЕДВАЩАТА ИСТОРИЯ" : "THE NEXT STORY"}</p>
        <Link href={`/${locale}/map`}>
          {bg ? "Започва с теб." : "Starts with you."}
          <ArrowUpRight />
        </Link>
      </div>
      <div className="experience-footer-grid">
        <div>
          <strong>Discover Burgas.</strong>
          <p>
            {bg ? "Всяко място разказва история." : "Every place has a story."}
          </p>
          <small>
            {bg
              ? "Независим конкурсен прототип. Не представлява Eurovision, EBU, БНТ или Община Бургас."
              : "Independent competition prototype. Not an official Eurovision, EBU, BNT or Burgas Municipality service."}
          </small>
        </div>
        <nav aria-label={bg ? "Разгледай" : "Explore"}>
          {[
            ["map", bg ? "Карта и места" : "Map and places"],
            ["eat", bg ? "Кафе и вечеря" : "Coffee and dining"],
            ["stay", bg ? "Нощувки" : "Stays"],
            ["story", bg ? "Историята на Бургас" : "The story of Burgas"],
            ["demo", bg ? "QR демонстрация" : "QR demo"],
          ].map(([slug, label]) => (
            <Link href={`/${locale}/${slug}`} key={slug}>
              {label}
              <ArrowUpRight size={14} />
            </Link>
          ))}
        </nav>
        <nav aria-label={bg ? "За платформата" : "About the platform"}>
          {[
            [
              "sources",
              bg
                ? "Източници и права за изображенията"
                : "Sources and image credits",
            ],
            ["report", bg ? "Докладвай проблем" : "Report an issue"],
            ["privacy", bg ? "Поверителност" : "Privacy"],
            [
              "install",
              bg
                ? "Инсталиране и офлайн истории"
                : "Install and offline stories",
            ],
          ].map(([slug, label]) => (
            <Link href={`/${locale}/${slug}`} key={slug}>
              {label}
              <ArrowUpRight size={14} />
            </Link>
          ))}
        </nav>
      </div>
      <div className="experience-footer-bottom">
        <span>© 2026 Discover Burgas</span>
        <span>
          {bg
            ? "Датата на проверка е посочена за всяко място."
            : "Each place shows its verification date."}
        </span>
      </div>
    </footer>
  );
}
