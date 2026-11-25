import {notFound} from "next/navigation";
import {loadPublishedLandmarks} from "@/lib/backend";
import {isLocale} from "@/types/content";
import {DiscoveryStudio} from "@/components/studio/DiscoveryStudio";

export const metadata={title:"Discover Burgas — Discovery Studio",robots:{index:false,follow:false}};
export default async function PreviewPage({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;
  if(!isLocale(locale))notFound();
  return <DiscoveryStudio locale={locale} places={await loadPublishedLandmarks()}/>;
}
