"use client";
import Image from "@/components/SafeImage";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {BookOpenText,MapPinned,Navigation,QrCode,ScanLine,ArrowUpRight} from "lucide-react";
import type {Locale} from "@/types/content";
import {journeyTimeline} from "@/lib/journey-timeline";
import "./PhoneJourney.css";

export function PhoneJourney({locale}:{locale:Locale}){
 const bg=locale==="bg";
 const [active,setActive]=useState(0),[enhanced,setEnhanced]=useState(false);
 const section=useRef<HTMLElement>(null),current=useRef(0);
 useEffect(()=>{
  const element=section.current;if(!element)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)"),short=matchMedia("(max-height: 640px)");
  const panels=element.querySelectorAll<HTMLElement>("[data-journey-layer]");
  let frame=0,enabled=false,start=0,travel=1,lastProgress=-1;
  const update=()=>{
   frame=0;if(!enabled)return;
   const timeline=journeyTimeline((scrollY-start)/travel);
   if(timeline.progress===lastProgress)return;
   lastProgress=timeline.progress;
   element.style.setProperty("--journey-progress",String(timeline.progress));
   panels.forEach(panel=>{
    const offset=Number(panel.dataset.journeyLayer)-timeline.position,opacity=Math.max(0,1-Math.abs(offset));
    panel.style.opacity=String(opacity);
    panel.style.transform=`translate3d(0,${offset*22}px,0) scale(${1-Math.min(1,Math.abs(offset))*.025})`;
    panel.style.visibility=opacity>0?"visible":"hidden";
   });
   if(current.current!==timeline.active){
    if(element.querySelector(".journey-screens")?.contains(document.activeElement))element.querySelector<HTMLElement>("#phone-guide-title")?.focus({preventScroll:true});
    current.current=timeline.active;setActive(timeline.active);
   }
  };
  const schedule=()=>{if(enabled&&!frame)frame=requestAnimationFrame(update);};
  const measure=()=>{
   enabled=!reduced.matches&&!short.matches;lastProgress=-1;setEnhanced(enabled);element.dataset.enhanced=String(enabled);
   const pin=element.querySelector<HTMLElement>(".phone-guide-grid");
   const top=pin?parseFloat(getComputedStyle(pin).top)||0:0;
   start=element.getBoundingClientRect().top+scrollY-top;
   travel=Math.max(1,element.offsetHeight-(pin?.offsetHeight||innerHeight));
   if(!enabled){panels.forEach(panel=>panel.removeAttribute("style"));return;}schedule();
  };
  const observer=new ResizeObserver(measure);observer.observe(element);measure();
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",measure);window.addEventListener("pageshow",measure);
  reduced.addEventListener("change",measure);short.addEventListener("change",measure);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",measure);window.removeEventListener("pageshow",measure);reduced.removeEventListener("change",measure);short.removeEventListener("change",measure);};
 },[]);
 const steps=[
  {Icon:ScanLine,title:bg?"Сканирай знака":"Scan the sign",text:bg?"Един QR код отваря точното място.":"One QR code opens the exact place."},
  {Icon:BookOpenText,title:bg?"Открий историята":"Discover the story",text:bg?"Кратък разказ, факти и източници.":"A concise story, facts and sources."},
  {Icon:MapPinned,title:bg?"Виж какво е наблизо":"See what is nearby",text:bg?"Избери следващата си спирка.":"Choose your next stop."},
  {Icon:Navigation,title:bg?"Продължи с любимата карта":"Continue in your maps app",text:bg?"Отвори упътване в избраното приложение.":"Open directions in your chosen app."}
 ];
 const destination=encodeURIComponent("Archaeological Museum Burgas Bulgaria");
 const screens=[
  <div className="phone-scan" key="scan"><div className="scan-window"><i/><i/><i/><i/><div className="scan-line"/><Image src="/api/qr/archaeological-museum?format=svg" unoptimized alt={bg?"QR код за Археологическия музей":"QR code for the Archaeological Museum"} width={165} height={165}/></div><strong>{bg?"Сканирай и открий":"Scan and discover"}</strong><small>{bg?"Кодът отваря страницата на музея.":"The code opens the museum page."}</small><Link className="phone-link" href={`/${locale}/places/archaeological-museum`}>{bg?"Или отвори тук":"Or open here"}<ArrowUpRight size={15}/></Link></div>,
  <div className="phone-story" key="story"><div className="phone-photo"><Image src="/images/archaeological.jpg" fill sizes="300px" alt={bg?"Археологически музей — Бургас":"Archaeological Museum — Burgas"}/></div><p>{bg?"МУЗЕИТЕ НА БУРГАС":"BURGAS MUSEUMS"}</p><h3>{bg?"Археологически музей":"Archaeological Museum"}</h3><small>{bg?"Открий най-ранната история на Бургаския залив.":"Discover the earliest history of Burgas Bay."}</small><Link className="phone-link" href={`/${locale}/places/archaeological-museum`}>{bg?"Прочети историята":"Read the story"}<ArrowUpRight size={15}/></Link></div>,
  <div className="phone-map" key="map"><div className="mini-map" aria-hidden="true"><div className="mini-street a"/><div className="mini-street b"/><div className="mini-water"/><span className="mini-pin p1">1</span><span className="mini-pin p2">2</span><span className="mini-pin p3">3</span></div><small>{bg?"Илюстрация на стъпките, не географска карта":"Journey illustration, not a geographic map"}</small><h3>{bg?"Наблизо до теб":"Near you"}</h3><Link className="phone-link" href={`/${locale}/map`}>{bg?"Отвори реалната карта":"Open the real map"}<ArrowUpRight size={15}/></Link></div>,
  <div className="phone-route" key="route"><div className="route-badge"><Navigation/></div><h3>{bg?"Към музея.":"To the museum."}</h3><small>{bg?"Избери приложение. Външният сайт ще ти помогне с упътването.":"Choose an app. The external site will help with directions."}</small>{[["Google Maps",`https://www.google.com/maps/dir/?api=1&destination=${destination}`],["Apple Maps",`https://maps.apple.com/?daddr=${destination}`],["Waze",`https://waze.com/ul?q=${destination}&navigate=yes`]].map(([name,href])=><a key={name} href={href} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={16}/></a>)}</div>
 ];
 return <><section ref={section} className="phone-guide-section scroll-journey journey-v2" data-active-step={active} data-enhanced={enhanced} aria-labelledby="phone-guide-title">
  <div className="shell phone-guide-grid"><div className="phone-guide-copy">
   <p className="eyebrow">{bg?"От знака до следващата история":"From the sign to the next story"}</p>
   <h2 className="display" id="phone-guide-title" tabIndex={-1}>{bg?"Градът е вече в телефона ти.":"The city is already in your phone."}</h2>
   <div className="journey-caption-stack">{steps.map(({title,text},i)=><div className="journey-caption" data-journey-layer={i} aria-hidden={enhanced&&active!==i} key={title}><span className="journey-chapter">0{i+1} / 04</span><h3>{title}</h3><p>{text}</p></div>)}</div>
   <ol className="journey-track" aria-label={bg?"Стъпки в мобилния гид":"Mobile guide steps"}>{steps.map(({Icon,title},i)=><li key={title} aria-current={enhanced&&active===i?"step":undefined} className={active===i?"active":""}><Icon size={18}/><span className="sr-only">{title}</span><span aria-hidden="true">0{i+1}</span></li>)}</ol>
   <div className="journey-progress" aria-hidden="true"><span/></div>
   <div className="journey-footer"><span>{bg?"Скролни, за да продължиш":"Scroll to continue"}</span><a href="#phone-guide-end">{bg?"Пропусни представянето":"Skip walkthrough"}</a></div>
  </div><div className="phone-stage"><div className="journey-orbit" aria-hidden="true"/><div className="phone-shell"><div className="phone-island"/><div className="phone-status" aria-hidden="true"><span>9:41</span><span>● ▰</span></div><div className="phone-screen"><div className="phone-app-head"><span className="mini-brand"><QrCode size={18}/><b>{bg?"ОТКРИЙ":"DISCOVER"}</b></span><span aria-hidden="true">0{active+1} / 04</span></div>
   <div className="journey-screens" id="journey-panel">{screens.map((screen,i)=><div className="journey-screen-layer" data-journey-layer={i} role="group" aria-label={steps[i].title} aria-hidden={enhanced&&active!==i} inert={enhanced&&active!==i} key={steps[i].title}>{screen}</div>)}</div>
  </div><div className="phone-home"/></div></div></div>
 </section><div id="phone-guide-end" tabIndex={-1}/></>;
}
