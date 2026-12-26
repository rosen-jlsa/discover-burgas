import type { Metadata } from "next";
export { default } from "./preview/page";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const bg = locale === "bg";
  return {
    title: bg
      ? "Открий Бургас — културен гид, карта и маршрути"
      : "Discover Burgas — Cultural Guide, Map & Routes",
    description: bg
      ? "Открий културните истории на Бургас и региона. Сканирай QR код, отвори книга с история и намери следващото място."
      : "Discover Burgas and its region. Scan a QR code, open a story and find your next destination.",
    alternates: {
      canonical: `/${locale}`,
      languages: { "bg-BG": "/bg", en: "/en" },
    },
  };
}
