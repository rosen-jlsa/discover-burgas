import { EditorialHero } from "@/components/EditorialHero";
import Link from "next/link";
import Image from "@/components/SafeImage";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Map,
  Navigation,
  QrCode,
  ScanLine,
} from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale } from "@/types/content";

export default async function DemoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bg = locale === "bg";
  const steps = [
    [
      ScanLine,
      bg ? "Покажи проблема" : "Show the problem",
      bg
        ? "Минаваме покрай културни места, без да познаваме историите им."
        : "We pass cultural places without knowing their stories.",
    ],
    [
      Map,
      bg ? "Отвори картата" : "Open the map",
      bg
        ? "Четиринадесет проверени места в Бургас и региона с достъпна списъчна алтернатива."
        : "Fourteen verified places across Burgas and the region with an accessible list alternative.",
    ],
    [
      QrCode,
      bg ? "Сканирай кода" : "Scan the code",
      bg
        ? "Телефонът отваря постоянната страница на Акве Калиде."
        : "The phone opens the permanent Aquae Calidae page.",
    ],
    [
      Navigation,
      bg ? "Продължи" : "Continue",
      bg
        ? "Избери близко място и навигация с Google Maps, Apple Maps или Waze."
        : "Choose a nearby place and navigate with Google Maps, Apple Maps or Waze.",
    ],
  ] as const;
  return (
    <main className="demo-experience">
      <EditorialHero
        locale={locale}
        chapter={bg ? "07 / ЕДИН QR. ЦЯЛ ГРАД." : "07 / ONE QR. A WHOLE CITY."}
        title={
          bg ? (
            <>
              Историята е тук.
              <br />
              <em>Просто сканирай.</em>
            </>
          ) : (
            <>
              The story is here.
              <br />
              <em>Just scan.</em>
            </>
          )
        }
        description={
          bg
            ? "От знака до историята на мястото, близките открития и следващата спирка. Работещият път на Discover Burgas."
            : "From a sign to the story of a place, nearby discoveries and your next stop. The working Discover Burgas journey."
        }
        actionHref={`/${locale}/demo/sign/aquae-calidae`}
        actionLabel={
          bg ? "Отвори демонстрационния знак" : "Open the demonstration sign"
        }
      />
      <section className="demo-flow-section" id="demo-flow">
        <div className="demo-section-heading">
          <div>
            <p className="demo-overline">
              {bg
                ? "ОТ ФИЗИЧЕСКИЯ СВЯТ КЪМ ДИГИТАЛНИЯ"
                : "FROM THE PHYSICAL WORLD TO DIGITAL"}
            </p>
            <h2>
              {bg ? (
                <>
                  Пътят е <em>прост.</em>
                </>
              ) : (
                <>
                  The journey is <em>simple.</em>
                </>
              )}
            </h2>
          </div>
          <p>
            {bg
              ? "Четири ясни стъпки превръщат случайното минаване покрай забележителност в лично културно преживяване."
              : "Four clear steps turn passing a landmark into a personal cultural experience."}
          </p>
        </div>
        <div className="demo-flow-grid">
          {steps.map(([Icon, title, text], i) => (
            <article className="demo-flow-card" key={title}>
              <div className="demo-flow-meta">
                <span>0{i + 1}</span>
                <Icon size={20} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              {i < steps.length - 1 && (
                <ArrowRight className="demo-flow-arrow" size={18} />
              )}
            </article>
          ))}
        </div>
      </section>
      <section className="demo-scan-section">
        <div className="demo-scan-copy">
          <p className="demo-overline">{bg ? "ОПИТАЙ СЕГА" : "TRY IT NOW"}</p>
          <h2>
            {bg ? (
              <>
                Сканирай.
                <br />
                <em>Историята те чака.</em>
              </>
            ) : (
              <>
                Scan it.
                <br />
                <em>The story is waiting.</em>
              </>
            )}
          </h2>
          <p>
            {bg
              ? "Този QR код води към постоянната страница на Акве Калиде. Сканирай го с камерата на телефона или отвори страницата директно."
              : "This QR code opens Aquae Calidae’s permanent page. Scan it with your phone camera or open the page directly."}
          </p>
          <Link
            className="demo-primary"
            href={`/${locale}/places/aquae-calidae`}
          >
            {bg
              ? "Отвори страницата на Акве Калиде"
              : "Open the Aquae Calidae page"}
            <ExternalLink size={16} />
          </Link>
        </div>
        <aside className="demo-real-sign">
          <div className="demo-sign-brand">
            <span className="demo-sign-mark">
              <Compass size={18} />
            </span>
            <span>
              ОТКРИЙ
              <br />
              БУРГАС
            </span>
            <small>
              {bg
                ? "КУЛТУРА · ИСТОРИИ · МАРШРУТИ"
                : "CULTURE · STORIES · ROUTES"}
            </small>
          </div>
          <div className="demo-sign-copy">
            <p>{bg ? "ТУРИСТИЧЕСКИ КОМПЛЕКС" : "CULTURAL LANDMARK"}</p>
            <h3>{bg ? "Акве Калиде" : "Aquae Calidae"}</h3>
            <span>
              {bg
                ? "Сканирай и открий историята на това място."
                : "Scan to discover the story of this place."}
            </span>
          </div>
          <Image
            unoptimized
            src="/api/qr/aquae-calidae?format=svg"
            width={260}
            height={260}
            alt={
              bg
                ? "Работещ QR код към страницата на Акве Калиде"
                : "Working QR code to Aquae Calidae page"
            }
          />
          <div className="demo-sign-foot">
            <span>DISCOVER BURGAS · DEMO</span>
            <Link href={`/${locale}/demo/sign/aquae-calidae`}>
              {bg ? "Печатен вариант" : "Print-ready sign"}
              <ArrowRight size={14} />
            </Link>
          </div>
          <p className="demo-sign-disclaimer">
            {bg
              ? "Демонстрационно предложение · не е поставена физическа табела"
              : "Demonstration proposal · no physical sign is installed"}
          </p>
        </aside>
      </section>
      <section className="demo-next-section">
        <span>02</span>
        <div>
          <p className="demo-overline">
            {bg ? "ПРОДЪЛЖИ ДА ОТКРИВАШ" : "KEEP EXPLORING"}
          </p>
          <h2>
            {bg
              ? "Една история води към следващата."
              : "One story leads to the next."}
          </h2>
        </div>
        <Link className="demo-primary" href={`/${locale}/map`}>
          {bg ? "Избери следваща спирка" : "Choose your next stop"}
          <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
