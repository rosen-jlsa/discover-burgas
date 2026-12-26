"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Compass, RotateCcw, Sparkles } from "lucide-react";
import Image from "@/components/SafeImage";
import type { DiscoverablePlace } from "@/lib/discovery";
import type { Locale } from "@/types/content";
import "./discovery-cards.css";

export function SpatialLibrary({ items, locale, paused, onOpen }: {
  items: DiscoverablePlace[]; locale: Locale; paused: boolean;
  onOpen: (item: DiscoverablePlace) => void; selectedId?: string;
}) {
  const bg = locale === "bg";
  const track = useRef<HTMLUListElement>(null);
  const [flipped, setFlipped] = useState<string>();
  const [grid, setGrid] = useState(false);
  const move = (direction: number) => {
    const node = track.current;
    if (!node) return;
    const reduce = paused || matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * ((node.firstElementChild?.getBoundingClientRect().width || 320) + 24), behavior: reduce ? "instant" : "smooth" });
  };
  return <div className="discovery-deck" data-still={paused}>
    <div className="deck-toolbar">
      <p><Sparkles size={18} aria-hidden="true" />{bg ? "Едно място. Нова история." : "One place. A new story."}</p>
      <div>
        <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>{grid ? (bg ? "Разгледай картите" : "Browse cards") : (bg ? "Фотографски списък" : "Photo list")}</button>
        {!grid && <><button type="button" aria-label={bg ? "Предишни места" : "Previous places"} onClick={() => move(-1)}><ArrowLeft size={20} /></button><button type="button" aria-label={bg ? "Следващи места" : "Next places"} onClick={() => move(1)}><ArrowRight size={20} /></button></>}
      </div>
    </div>
    {!items.length ? <div className="ds-empty"><h3>{bg ? "Няма намерени места" : "No places found"}</h3><p>{bg ? "Промени търсенето или изчисти филтрите." : "Change your search or clear the filters."}</p></div> :
      <ul ref={track} className={`deck-track${grid ? " deck-grid" : ""}`} aria-label={bg ? "Карти на местата" : "Place discovery cards"} tabIndex={0} onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); }
      }}>
        {items.map(item => {
          const open = flipped === item.id;
          return <li className="discovery-card" key={item.id} data-flipped={open}>
            <div className="discovery-card-inner">
              <div className="discovery-card-front" inert={open} aria-hidden={open}>
                <button className="card-reveal" type="button" aria-expanded={open} onClick={e => { if (grid) { onOpen(item); return; } const card = e.currentTarget.closest("li"); setFlipped(item.id); requestAnimationFrame(() => (card?.querySelector(".card-turn-back") as HTMLButtonElement | null)?.focus({ preventScroll: true })); }}>
                  <div className={`discovery-card-photo${!item.image ? " discovery-card-illustration" : ""}`}>
                    {item.image ? <Image src={item.image} fill sizes="(max-width: 600px) 86vw, (max-width: 1000px) 45vw, 400px" alt="" /> : <><Compass size={72} strokeWidth={1} aria-hidden="true" /><span>{bg ? "Илюстративна корица" : "Illustrative cover"}</span></>}
                    <span className="discovery-card-location">{item.area}</span>
                    <span className="discovery-card-corner" aria-hidden="true"><ArrowRight size={22} /></span>
                  </div>
                  <div className="discovery-card-title"><span>{item.kind === "place" ? (bg ? "Културно откритие" : "Cultural discovery") : (bg ? "Градски срещи" : "City encounters")}</span><h3>{item.name}</h3><span className="discovery-card-prompt">{bg ? "Какво се крие тук?" : "What will you discover?"}<RotateCcw size={16} aria-hidden="true" /></span></div>
                </button>
              </div>
              <div className="discovery-card-back" inert={!open} aria-hidden={!open}>
                <button className="card-turn-back" type="button" aria-label={bg ? "Обърни към снимката" : "Back to photo"} onClick={e => { const card = e.currentTarget.closest('li'); setFlipped(undefined); requestAnimationFrame(() => (card?.querySelector('.card-reveal') as HTMLButtonElement | null)?.focus()); }}><RotateCcw size={20} /></button>
                <Compass className="card-back-compass" size={46} strokeWidth={1} aria-hidden="true" />
                <span>{item.area}</span><h3>{item.name}</h3><p>{item.summary}</p>
                <div className="card-back-actions"><button type="button" onClick={() => onOpen(item)}>{bg ? "Виж мястото" : "Explore this place"}<ArrowRight size={18} aria-hidden="true" /></button><a href={item.navigation} target="_blank" rel="noreferrer">{bg ? "Навигация" : "Directions"}<ArrowRight size={16} aria-hidden="true" /></a></div>
                <small>{bg ? "Истинско място. Твоята следваща спирка." : "A real place. Your next stop."}</small>
              </div>
            </div>
          </li>;
        })}
      </ul>}
    {!grid && items.length > 1 && <p className="deck-hint">{bg ? "Плъзни за още места · Докосни карта, за да откриеш историята" : "Swipe to explore · Tap a card to reveal its story"}</p>}
  </div>;
}
