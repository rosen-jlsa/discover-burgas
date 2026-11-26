import {notFound} from "next/navigation";
import {loadPublishedLandmarks} from "@/lib/backend";
import {isLocale} from "@/types/content";
import {DiscoveryStudio} from "@/components/studio/DiscoveryStudio";

export const metadata={title:"Discover Burgas — Discovery Studio",robots:{index:false,follow:false}};
export default async function PreviewPage({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{q?:string;collection?:string}>}){
  const {locale}=await params;
  if(!isLocale(locale))notFound();
  const search=await searchParams;const filter=["all","place","dinner","coffee","nightlife","summer"].includes(search.collection||"")?search.collection:"all";
  return <DiscoveryStudio initialQuery={search.q||""} initialFilter={filter} locale={locale} places={await loadPublishedLandmarks()}/>;
}
