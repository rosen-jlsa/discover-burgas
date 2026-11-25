import {notFound} from "next/navigation";
import {Inter,Manrope} from "next/font/google";
import {loadPublishedLandmarks,loadRoutes} from "@/lib/backend";
import {isLocale} from "@/types/content";
import {BetaPreview} from "@/components/beta/BetaPreview";

const inter=Inter({subsets:["latin","cyrillic"],variable:"--beta-text",display:"swap"});
const manrope=Manrope({subsets:["latin","cyrillic"],variable:"--beta-display",display:"swap"});
export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return {title:locale==="bg"?"Discover Burgas — Beta preview":"Discover Burgas — Beta preview",description:locale==="bg"?"Експериментално представяне на културния гид Discover Burgas.":"Experimental presentation of the Discover Burgas cultural guide.",robots:{index:false,follow:false}};}
export default async function BetaPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();
 const [places,routes]=await Promise.all([loadPublishedLandmarks(),loadRoutes()]);
 return <div className={`${inter.variable} ${manrope.variable}`}><BetaPreview locale={locale} places={places} routes={routes}/></div>;
}
