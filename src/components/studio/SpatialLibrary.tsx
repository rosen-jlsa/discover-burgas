"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { DiscoverablePlace } from "@/lib/discovery";
import type { Locale } from "@/types/content";
const Scene = dynamic(() => import("./BookScene"), {
  ssr: false,
  loading: () => (
    <div className="spatial-loading" role="status">
      Discover Burgas · 3D…
    </div>
  ),
});
const subscribe = (cb: () => void) => {
  const m = matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const snapshot = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function SpatialLibrary({
  items,
  locale,
  paused,
  onOpen,
  selectedId,
}: {
  items: DiscoverablePlace[];
  locale: Locale;
  paused: boolean;
  onOpen: (item: DiscoverablePlace) => void;
  selectedId?: string;
}) {
  const bg = locale === "bg",
    reduced = useSyncExternalStore(subscribe, snapshot, () => true);
  const root = useRef<HTMLDivElement>(null),
    gesture = useRef({ x: 0, moved: false }),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [index, setIndex] = useState(
      Math.max(0, Math.min(2, items.length - 1)),
    ),
    [list, setList] = useState(false),
    [lost, setLost] = useState(false),
    [visible, setVisible] = useState(false),
    [hover, setHover] = useState(false),
    [focused, setFocused] = useState(false),
    [hidden, setHidden] = useState(false),
    [opening, setOpening] = useState<string>();
  const autoDirection = useRef(1);
  const current = Math.max(0, Math.min(index, Math.max(0, items.length - 1))),
    item = items[current];
  const active =
    visible &&
    !paused &&
    !reduced &&
    !hover &&
    !focused &&
    !hidden &&
    !selectedId &&
    !opening &&
    !list &&
    !lost;
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(node);
    const change = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", change);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!active || items.length < 2) return;
    const id = setInterval(
      () =>
        setIndex((i) => {
          if (i >= items.length - 1) autoDirection.current = -1;
          if (i <= 0) autoDirection.current = 1;
          return i + autoDirection.current;
        }),
      7000,
    );
    return () => clearInterval(id);
  }, [active, items.length]);
  const step = (delta: number) =>
    setIndex(
      (i) =>
        (Math.min(i, items.length - 1) + delta + items.length) %
        Math.max(1, items.length),
    );
  const pick = (chosen: DiscoverablePlace) => {
    if (gesture.current.moved) return;
    if (timer.current) clearTimeout(timer.current);
    setOpening(chosen.id);
    timer.current = setTimeout(
      () => {
        setOpening(undefined);
        onOpen(chosen);
      },
      reduced || paused ? 0 : 650,
    );
  };
  const fallback = (
    <ul className="spatial-list">
      {items.map((v) => (
        <li key={v.id}>
          <button
            type="button"
            onClick={() => onOpen(v)}
            aria-label={`${bg ? "Отвори" : "Open"} ${v.name}`}
          >
            {v.image ? (
              <div>
                <Image
                  src={v.image}
                  fill
                  sizes="(max-width:700px) 90vw, 400px"
                  alt=""
                />
              </div>
            ) : (
              <div className="spatial-art" aria-hidden="true">
                ◎
              </div>
            )}
            <small>{v.area}</small>
            <strong>{v.name}</strong>
            <span>{bg ? "Отвори историята" : "Open the story"} ↗</span>
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div
      ref={root}
      className="spatial-library"
      data-index={current}
      data-active={active}
      data-opening={Boolean(opening)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node))
          setFocused(false);
      }}
    >
      <div className="spatial-tools">
        <span>
          {bg ? "Книги за любопитни хора" : "Volumes for curious minds"}
        </span>
        {!lost && !reduced ? (
          <button
            type="button"
            aria-pressed={list}
            onClick={() => setList(!list)}
          >
            {list
              ? bg
                ? "3D лавица"
                : "3D shelf"
              : bg
                ? "Фотографски списък"
                : "Photo list"}
          </button>
        ) : (
          <span role="status">
            {bg
              ? "Всички места са достъпни в списъка"
              : "All places are available in the list"}
          </span>
        )}
      </div>
      {!items.length ? (
        <div className="ds-empty">
          <h3>{bg ? "Няма намерени места" : "No places found"}</h3>
          <p>
            {bg
              ? "Промени търсенето или изчисти филтрите."
              : "Change your search or clear the filters."}
          </p>
        </div>
      ) : list || lost || reduced ? (
        fallback
      ) : (
        <SceneBoundary fallback={fallback}>
          <div
            className="spatial-stage"
            tabIndex={0}
            role="region"
            aria-label={
              bg
                ? "3D библиотека. Използвай стрелките за избор."
                : "3D library. Use arrow keys to choose a book."
            }
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(true);
            }}
            onPointerLeave={() => setHover(false)}
            onPointerDown={(e) => {
              gesture.current = { x: e.clientX, moved: false };
            }}
            onPointerMove={(e) => {
              if (e.buttons && Math.abs(e.clientX - gesture.current.x) > 8)
                gesture.current.moved = true;
            }}
            onPointerUp={(e) => {
              if (gesture.current.moved)
                step(e.clientX < gesture.current.x ? 1 : -1);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                step(1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                step(-1);
              }
              if (e.key === "Enter" && item) pick(item);
            }}
          >
            <Scene
              items={items}
              index={current}
              active={active}
              selectedId={opening || selectedId}
              onPick={pick}
              onUnavailable={() => setLost(true)}
            />
          </div>
        </SceneBoundary>
      )}
      {item && !list && !lost && !reduced && (
        <div className="spatial-caption">
          <button
            type="button"
            aria-label={bg ? "Предишни книги" : "Previous books"}
            onClick={() => step(-1)}
          >
            ←
          </button>
          <div aria-live="polite">
            <small>
              {current + 1} / {items.length} · {item.area}
            </small>
            <h3>{item.name}</h3>
            {item.credit && (
              <small className="spatial-credit">{item.credit}</small>
            )}
            <button
              type="button"
              className="spatial-open"
              onClick={() => {
                gesture.current.moved = false;
                pick(item);
              }}
            >
              {bg ? "Отвори книгата" : "Open this book"} ↗
            </button>
          </div>
          <button
            type="button"
            aria-label={bg ? "Следващи книги" : "Next books"}
            onClick={() => step(1)}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
