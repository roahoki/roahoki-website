"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DURATION } from "@/lib/motion/tokens";
import { Star } from "./brand";
import { vote } from "./content";
import { motionOk } from "./motion-ok";

gsap.registerPlugin(useGSAP);

const KEY = "laventanita:voto";

/**
 * "Vota por tu favorito", como el afiche de cuatro cuadrantes que tienen en
 * la ventana. En esta maqueta el voto queda guardado en el celular; con el
 * sitio real se contaría de verdad.
 */
export function Vote() {
  const [choice, setChoice] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChoice(window.localStorage.getItem(KEY));
  }, []);

  // El sticker de la estrella cae sobre el sabor elegido, como el del afiche.
  useGSAP(
    () => {
      if (!choice || !motionOk()) return;
      gsap.fromTo(
        `[data-lv-sticker="${choice}"]`,
        { scale: 2.2, rotate: -40, opacity: 0 },
        {
          scale: 1,
          rotate: -12,
          opacity: 1,
          duration: DURATION.base,
          ease: "back.out(2)",
        },
      );
    },
    { scope: root, dependencies: [choice] },
  );

  const pick = (slug: string) => {
    window.localStorage.setItem(KEY, slug);
    setChoice(slug);
  };

  const chosen = vote.options.find((o) => o.slug === choice);

  return (
    <div ref={root}>
      <ul className="lv-vote__grid">
        {vote.options.map((option) => {
          const selected = option.slug === choice;
          return (
            <li key={option.slug}>
              <button
                type="button"
                className="lv-vote__option"
                aria-pressed={selected}
                onClick={() => pick(option.slug)}
              >
                <Image
                  src={option.image}
                  alt={option.alt}
                  width={720}
                  height={900}
                  sizes="(max-width: 480px) 50vw, 240px"
                  className="lv-vote__photo"
                />
                <span className="lv-vote__cta">
                  {selected ? "tu voto" : `votar por ${option.name}`}
                </span>
                {selected ? (
                  <span
                    className="lv-vote__sticker"
                    data-lv-sticker={option.slug}
                  >
                    <Star color="var(--lv-accent)" />
                    <span>mi favorito</span>
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="lv-vote__result" aria-live="polite">
        {chosen
          ? `Votaste por ${chosen.name}. Puedes cambiarlo cuando quieras.`
          : "Toca un sabor para votar."}
      </p>
    </div>
  );
}
