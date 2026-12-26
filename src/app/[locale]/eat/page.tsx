import { EditorialHero } from "@/components/EditorialHero";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiningExplorer } from "@/components/DiningExplorer";
import { isLocale } from "@/types/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const bg = locale === "bg";
  return {
    title: bg
      ? "Кафе, ресторанти и нощен живот в Бургас"
      : "Cafés, restaurants and nightlife in Burgas",
    description: bg
      ? "Открий подбрани места за кафе, вечеря и нощен живот в Бургас."
      : "Discover curated places for coffee, dinner and nightlife in Burgas.",
    alternates: {
      canonical: `/${locale}/eat`,
      languages: { "bg-BG": "/bg/eat", en: "/en/eat" },
    },
  };
}

export default async function EatPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { category } = await searchParams;
  const initial = [
    "coffee",
    "dinner",
    "seaside",
    "nightlife",
    "steakhouse",
  ].includes(category ?? "")
    ? category
    : "";
  const bg = locale === "bg";

  return (
    <div className="dining-page">
      <EditorialHero
        locale={locale}
        chapter={bg ? "04 / НА МАСАТА" : "04 / AT THE TABLE"}
        title={
          bg ? (
            <>
              От първото кафе.
              <br />
              <em>До последния танц.</em>
            </>
          ) : (
            <>
              From the first coffee.
              <br />
              <em>To the last dance.</em>
            </>
          )
        }
        description={
          bg
            ? "Открий своята маса, любимия бар и следващата причина да останеш още малко в Бургас."
            : "Find your table, your favourite bar and another reason to stay a little longer in Burgas."
        }
        actionHref="#dining-places"
        actionLabel={bg ? "Намери своето място" : "Find your place"}
      />
      <section id="dining-places" className="dining-content-shell">
        <div className="dining-section-heading">
          <div>
            <p className="dining-overline">
              {bg ? "ПОДБРАНО ЗА ТЕБ" : "A CURATED SHORTLIST"}
            </p>
            <h2>{bg ? "Къде сядаме?" : "Where shall we sit?"}</h2>
          </div>
          <p>
            {bg
              ? "Места за бавна сутрин, дълга вечеря и нощ, която не бърза да свърши."
              : "For slow mornings, long dinners and nights in no hurry to end."}
          </p>
        </div>
        <DiningExplorer
          locale={locale}
          initialCategory={initial}
          googlePhotosEnabled={Boolean(process.env.GOOGLE_PLACES_API_KEY)}
        />
      </section>
    </div>
  );
}
