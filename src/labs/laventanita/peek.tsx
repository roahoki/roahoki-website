"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { DURATION, EASE } from "@/lib/motion/tokens";
import type { FlavorTag, Store } from "./content";
import { motionOk } from "./motion";
import { groupWeek, type Moment, type Status, statusLabel } from "./time";

gsap.registerPlugin(useGSAP);

// Cada sabor queda escrito un poco chueco, como a mano sobre el vidrio. Fijo y
// no al azar: tiene que verse igual cada vez que uno se asoma.
const TILTS = [-3, 1.5, -1, 2.5, -2, 1];

const TAGS: FlavorTag[] = ["vegan", "sin azúcar"];

// El tiempo que se toma el plumón en escribir toda la lista, sea larga o corta.
const WRITE_TOTAL = 0.6;

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Asomarse a una ventana: la pantalla entera se vuelve el vidrio de la
 * vitrina, con los sabores de hoy escritos a plumón. Crece desde la ventana
 * que se tocó, para que se entienda de dónde salió.
 */
export function Peek({
  store,
  status,
  moment,
  origin,
  onClose,
}: {
  store: Store;
  status: Status | null;
  moment: Moment | null;
  origin: HTMLElement | null;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [filter, setFilter] = useState<FlavorTag | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      back.current?.focus({ preventScroll: true });
      if (!motionOk()) return;

      const tl = gsap.timeline();
      if (origin) {
        const r = origin.getBoundingClientRect();
        const right = window.innerWidth - r.right;
        const bottom = window.innerHeight - r.bottom;
        tl.fromTo(
          el,
          {
            clipPath: `inset(${r.top}px ${right}px ${bottom}px ${r.left}px round 4px)`,
          },
          {
            clipPath: "inset(0px 0px 0px 0px round 0px)",
            duration: DURATION.base,
            ease: EASE.enter,
            clearProps: "clipPath",
          },
        );
      }
      const items = el.querySelectorAll("[data-lv-write]");
      tl.fromTo(
        items,
        { clipPath: "inset(-30% 100% -30% 0%)" },
        {
          clipPath: "inset(-30% 0% -30% 0%)",
          duration: DURATION.short,
          ease: EASE.stroke,
          stagger: WRITE_TOTAL / items.length,
        },
        origin ? "-=0.15" : 0,
      );
    },
    { scope: root },
  );

  // Mientras uno está asomado, la página de atrás no se mueve.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const week = groupWeek(store.week);
  const count = (tag: FlavorTag) =>
    store.flavors.filter((f) => f.tags?.includes(tag)).length;

  return (
    <div
      ref={root}
      className="lv-peek"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lv-peek-title"
    >
      <div className="lv-peek__bar">
        <button
          ref={back}
          type="button"
          className="lv-peek__back"
          onClick={onClose}
        >
          ← el muro
        </button>
        {status ? (
          <span
            className={`lv-status ${status.open ? "is-open" : "is-closed"}`}
          >
            {statusLabel(status)}
          </span>
        ) : null}
      </div>

      <header className="lv-peek__head">
        <p className="lv-peek__eyebrow">sabores del día</p>
        <h2 id="lv-peek-title" className="lv-peek__title">
          <span aria-hidden="true">🪟</span>
          {store.name}
        </h2>
      </header>

      <fieldset className="lv-chips">
        <legend className="lv-visually-hidden">filtrar sabores</legend>
        {TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={filter === tag}
            onClick={() => setFilter((f) => (f === tag ? null : tag))}
          >
            {tag} <span className="lv-chips__count">{count(tag)}</span>
          </button>
        ))}
      </fieldset>

      <ul className="lv-glass">
        {store.flavors.map((flavor, i) => {
          const dim = filter !== null && !flavor.tags?.includes(filter);
          return (
            <li
              key={flavor.name}
              data-lv-write
              className={dim ? "is-dim" : undefined}
              style={
                { "--tilt": `${TILTS[i % TILTS.length]}deg` } as CSSProperties
              }
            >
              <span className="lv-glass__name">{flavor.name}</span>
              {flavor.tags ? (
                <span className="lv-glass__tags">
                  {flavor.tags.join(" · ")}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>

      <section className="lv-peek__info" aria-label="cómo llegar">
        <p className="lv-peek__how">{store.howTo}</p>
        <dl className="lv-hours">
          {week.map((row) => (
            <div
              key={row.days}
              className={
                moment && row.members.includes(moment.day)
                  ? "lv-hours__row is-today"
                  : "lv-hours__row"
              }
            >
              <dt>{row.days}</dt>
              <dd>{row.time}</dd>
            </div>
          ))}
        </dl>
        <p className="lv-peek__address">{store.address}</p>
        <a
          className="lv-button"
          href={mapsUrl(store.mapsQuery)}
          target="_blank"
          rel="noreferrer"
        >
          cómo llegar
        </a>
      </section>
    </div>
  );
}
