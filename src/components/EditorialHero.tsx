import Image from "@/components/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "@/types/content";
export function EditorialHero({
  locale,
  chapter,
  title,
  description,
  actionHref,
  actionLabel,
  image,
  children,
}: {
  locale: Locale;
  chapter: string;
  title: ReactNode;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  image?: { src: string; alt: string; credit: string };
  children?: ReactNode;
}) {
  return (
    <section className={`editorial-hero ${image ? "with-photo" : ""}`}>
      <div className="editorial-hero-top">
        <span>DISCOVER BURGAS / {chapter}</span>
        <Link href={`/${locale}#ds-library`}>
          {locale === "bg" ? "Обратно в библиотеката" : "Back to the library"}
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="editorial-hero-grid">
        <div className="editorial-hero-copy">
          <h1>{title}</h1>
          <p>{description}</p>
          {actionHref && (
            <Link className="experience-action" href={actionHref}>
              {actionLabel}
              <ArrowUpRight size={17} />
            </Link>
          )}
          {children && <div className="editorial-hero-actions">{children}</div>}
        </div>
        {image && (
          <figure className="editorial-hero-photo">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              fetchPriority="high"
              sizes="(max-width:760px) 90vw, 45vw"
            />
            <figcaption>{image.credit}</figcaption>
          </figure>
        )}
      </div>
      <div className="editorial-hero-rule">
        <span>
          {locale === "bg" ? "БУРГАС И РЕГИОНА" : "BURGAS & THE REGION"}
        </span>
        <span>
          {locale === "bg"
            ? "ОТВОРИ СЛЕДВАЩАТА ИСТОРИЯ"
            : "OPEN THE NEXT STORY"}
        </span>
      </div>
    </section>
  );
}
