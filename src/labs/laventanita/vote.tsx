"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DURATION, EASE } from "@/lib/motion/tokens";
import { Star } from "./brand";
import { vote } from "./content";
import { motionOk } from "./motion-ok";

gsap.registerPlugin(useGSAP);

const KEY = "laventanita:voto";
const count = new Intl.NumberFormat("es-CL");

/**
 * "Vota por tu favorito", como el afiche de cuatro cuadrantes que tienen en
 * la ventana. Los votos de los demás están inventados, y la página lo dice al
 * lado del número: al votar se suma el tuyo y aparecen los resultados. En esta
 * maqueta el voto queda guardado en el celular.
 */
export function Vote() {
  const [choice, setChoice] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChoice(window.localStorage.getItem(KEY));
  }, []);

  const tally = vote.options.map((option) => ({
    ...option,
    votes: option.votes + (option.slug === choice ? 1 : 0),
  }));
  const total = tally.reduce((sum, option) => sum + option.votes, 0);
  const leader = tally.reduce((a, b) => (b.votes > a.votes ? b : a));
  const chosen = tally.find((option) => option.slug === choice);

  // Las barras se llenan y la estrella cae sobre el sabor elegido.
  useGSAP(
    () => {
      if (!choice || !motionOk()) return;
      gsap.from("[data-lv-bar]", {
        scaleX: 0,
        duration: DURATION.long,
        ease: EASE.enter,
        stagger: 0.05,
      });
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

  return (
    <div ref={root}>
      <p className="lv-mono lv-vote__count">
        <span>{count.format(total)} votos de ejemplo</span>
        <span>{vote.closes}</span>
      </p>
      <ul className="lv-vote__grid">
        {tally.map((option) => {
          const selected = option.slug === choice;
          const share = Math.round((option.votes / total) * 100);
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
                {choice && option.slug === leader.slug ? (
                  <span className="lv-vote__leader">va ganando</span>
                ) : null}
                {choice ? (
                  <span className="lv-vote__cta lv-vote__cta--result">
                    <span
                      className="lv-vote__bar"
                      data-lv-bar
                      style={{ transform: `scaleX(${share / 100})` }}
                    />
                    <span className="lv-vote__share">{share}%</span>
                    <span>{selected ? "tu voto" : option.name}</span>
                  </span>
                ) : (
                  <span className="lv-vote__cta">votar por {option.name}</span>
                )}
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
          : "Toca un sabor para votar y ver cómo va."}
      </p>
    </div>
  );
}
