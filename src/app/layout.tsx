import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./experience.css";
import "./identity.css";
import {Manrope,Literata} from "next/font/google";
const manrope=Manrope({subsets:["latin","cyrillic"],variable:"--font-ui",display:"swap"});
const literata=Literata({subsets:["latin","cyrillic"],variable:"--font-editorial",display:"swap"});
import { ServiceWorker } from "@/components/ServiceWorker";
import { appBaseUrl } from "@/lib/qr";

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl()),
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {},
  },
  title: { default: "Открий Бургас", template: "%s · Открий Бургас" },
  description: "Интерактивна платформа за културното наследство на Бургас.",
  manifest: "/manifest.webmanifest",
  applicationName: "Открий Бургас",
  appleWebApp:{capable:true,title:"Discover Burgas",statusBarStyle:"default"},
  authors: [{ name: "Discover Burgas" }],
  category: "travel",
  openGraph: {
    type: "website",
    siteName: "Открий Бургас",
    title: "Открий Бургас",
    description: "Културни истории, реални места и QR маршрути около Бургас.",
    locale: "bg_BG",
  },
  twitter: { card: "summary_large_image", title: "Открий Бургас", description: "Всяко място разказва история." },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icon-192.png" }
};
export const viewport: Viewport = { themeColor: "#ECECEC", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bg" data-scroll-behavior="smooth"><body className={`${manrope.variable} ${literata.variable} db-experience`}><ServiceWorker/>{children}</body></html>;
}
