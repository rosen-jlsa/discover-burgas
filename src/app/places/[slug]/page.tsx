import { cookies, headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { loadLandmark } from "@/lib/backend";

export default async function StablePlacePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!await loadLandmark(slug))notFound();const accept=(await headers()).get("accept-language")||"";const remembered=(await cookies()).get("locale")?.value;const locale=remembered==="bg"||remembered==="en"?remembered:accept.toLowerCase().startsWith("en")?"en":"bg";redirect(`/${locale}/places/${slug}`);}
