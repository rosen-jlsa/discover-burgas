import { EditorialHero } from "@/components/EditorialHero";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  MapPin,
  Route,
} from "lucide-react";
import { notFound } from "next/navigation";
import { StaySearchPanel } from "@/components/StaySearchPanel";
import { isLocale } from "@/types/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title:
      locale === "bg"
        ? "Нощувки в Бургас — планирай престоя си"
        : "Places to stay in Burgas — plan your stay",
    description:
      locale === "bg"
        ? "Избери дати и гости, сравни търсенията в Booking.com и Airbnb и планирай културния си маршрут в Бургас."
        : "Choose dates and guests, compare searches on Booking.com and Airbnb, and plan your cultural route in Burgas.",
    alternates: {
      canonical: `/${locale}/stay`,
      languages: { "bg-BG": "/bg/stay", en: "/en/stay" },
    },
  };
}

export default async function StayPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bg = locale === "bg";

  return (
    <div className="stay-page">
      <EditorialHero
        locale={locale}
        chapter={bg ? "05 / ОСТАНИ ОЩЕ" : "05 / STAY A LITTLE LONGER"}
        title={
          bg ? (
            <>
              Още един ден.
              <br />
              <em>Още един Бургас.</em>
            </>
          ) : (
            <>
              One more day.
              <br />
              <em>Another Burgas.</em>
            </>
          )
        }
        description={
          bg
            ? "Остави багажа. Подреди своите дати и намери време за местата, които не искаш да пропуснеш."
            : "Drop your bags. Choose your dates and make time for the places you don't want to miss."
        }
        actionHref="#stay-search"
        actionLabel={bg ? "Планирай престоя" : "Plan your stay"}
        image={{
          src: "/images/island.jpg",
          alt: bg ? "Остров Света Анастасия" : "St. Anastasia Island",
          credit: "EvelinaRibarova · CC BY-SA 4.0",
        }}
      />

      <section id="stay-search" className="stay-planner-shell">
        <div className="stay-section-heading">
          <div>
            <p className="stay-eyebrow">
              <span>01</span>
              {bg ? "ПЛАНИРАЙ СВОЯТА ПАУЗА" : "PLAN YOUR PAUSE"}
            </p>
            <h2>
              {bg ? (
                <>
                  Твоите дати.
                  <br />
                  Твоят Бургас.
                </>
              ) : (
                <>
                  Your dates.
                  <br />
                  Your Burgas.
                </>
              )}
            </h2>
          </div>
          <p>
            {bg
              ? "Задай датите и броя гости. Ще отворим търсенето в избраната платформа, където можеш да сравниш наличностите и условията."
              : "Set your dates and guest count. We’ll open your search on the platform you choose, where you can compare availability and terms."}
          </p>
        </div>
        <StaySearchPanel locale={locale} />
      </section>

      <section className="stay-route-band">
        <div className="stay-route-symbol">
          <Route size={27} />
          <span>02</span>
        </div>
        <div className="stay-route-copy">
          <p className="stay-eyebrow">
            {bg ? "ИЗЛЕЗ ОТВЪН СТАЯТА" : "STEP OUTSIDE"}
          </p>
          <h2>
            {bg ? "Бургас е част от престоя." : "Make Burgas part of the stay."}
          </h2>
          <p>
            {bg
              ? "Свържи мястото, където нощуваш, с историите, музеите и морския бряг. Избери следващата спирка от културната карта."
              : "Connect your stay with the city’s stories, museums and seafront. Choose your next stop on the cultural map."}
          </p>
          <div className="stay-route-links">
            <Link href={`/${locale}/routes/burgas-centre-stories`}>
              {bg
                ? "Разгледай централния маршрут"
                : "Explore the central route"}
              <ArrowUpRight size={17} />
            </Link>
            <Link href={`/${locale}/map`}>
              {bg ? "Отвори картата" : "Open the map"}
              <MapPin size={17} />
            </Link>
          </div>
        </div>
        <div
          className="stay-route-steps"
          aria-label={bg ? "Културен маршрут" : "Cultural route"}
        >
          <span>
            <i>01</i>
            {bg ? "Настани се" : "Check in"}
          </span>
          <b />
          <span>
            <i>02</i>
            {bg ? "Разходи се" : "Explore"}
          </span>
          <b />
          <span>
            <i>03</i>
            {bg ? "Остани още" : "Stay longer"}
          </span>
        </div>
      </section>

      <p className="stay-disclosure">
        {bg
          ? "„Открий Бургас“ не приема резервации или плащания и не е свързан с Booking.com или Airbnb. Външните платформи предоставят актуалните цени, наличности и условия."
          : "Discover Burgas does not accept bookings or payments and is not affiliated with Booking.com or Airbnb. The external platforms provide current prices, availability and terms."}
      </p>
    </div>
  );
}
