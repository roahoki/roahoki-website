"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { DURATION } from "@/lib/motion/tokens";
import { ConeIcon, Logo, Star } from "./brand";
import { stamps } from "./content";
import { motionOk } from "./motion-ok";

gsap.registerPlugin(useGSAP);

/**
 * Su tarjeta de timbres, como la que muestran en sus historias. Se puede
 * timbrar tocándola, para que se entienda el juego; la de verdad se agrega al
 * celular desde Ruklo, con el botón de abajo.
 */
export function Stamps() {
  const [count, setCount] = useState(stamps.start);
  const root = useRef<HTMLDivElement>(null);
  const full = count >= stamps.total;

  useGSAP(
    () => {
      if (!motionOk() || count === stamps.start) return;
      gsap.from(full ? "[data-lv-prize]" : `[data-lv-stamp="${count}"]`, {
        scale: 2,
        rotate: -30,
        opacity: 0,
        duration: DURATION.base,
        ease: "back.out(2)",
      });
    },
    { scope: root, dependencies: [count] },
  );

  return (
    <div ref={root}>
      <button
        type="button"
        className="lv-card"
        onClick={() => setCount(full ? 0 : count + 1)}
        aria-label={
          full
            ? "Tarjeta completa: helado gratis. Toca para empezar otra"
            : `Tarjeta de timbres: ${count} de ${stamps.total}. Toca para timbrar`
        }
      >
        <Logo className="lv-card__logo" />
        <span className="lv-card__grid" aria-hidden="true">
          {Array.from({ length: stamps.total }, (_, i) => {
            const n = i + 1;
            return (
              <span
                key={n}
                className={n <= count ? "lv-card__slot is-on" : "lv-card__slot"}
              >
                {n <= count ? (
                  <span data-lv-stamp={n}>
                    <ConeIcon />
                  </span>
                ) : null}
              </span>
            );
          })}
        </span>
        <span className="lv-card__foot lv-mono" aria-hidden="true">
          <span>timbres</span>
          <span>
            {count}/{stamps.total}
          </span>
        </span>
        {full ? (
          <span className="lv-card__prize" data-lv-prize aria-hidden="true">
            <Star color="var(--lv-accent)" />
            <span>helado gratis</span>
          </span>
        ) : null}
      </button>
      <p className="lv-mono lv-card__hint" aria-live="polite">
        {full
          ? "¡Completa! El próximo va por la casa."
          : "Toca la tarjeta para timbrar."}
      </p>
      <a className="lv-cta" href={stamps.url} target="_blank" rel="noreferrer">
        agrega la tarjeta a tu celular ↗
      </a>
    </div>
  );
}
