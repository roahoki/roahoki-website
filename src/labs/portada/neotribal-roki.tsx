"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { MOTION_OK, REVEAL_DEADLINE_MS } from "@/lib/motion/tokens";
import type { TribalPiece, TribalRoki } from "./tribal";

gsap.registerPlugin(useGSAP);

type Finish = "blanco" | "cromo";

/** Caja con lugar para las garras, que salen del contorno de roki. */
const VIEWBOX = "-70 -100 620 670";

const origin = (piece: TribalPiece) => `${piece.origin[0]} ${piece.origin[1]}`;

/**
 * roki neo tribal, para probar un cambio de estética en la portada. Entra como
 * un corte: las hojas aparecen de golpe, las garras crecen desde donde nacen y
 * al final se abre el ojo. En cromo, cada tanto le pasa un brillo.
 *
 * Arriba a la derecha se elige el acabado: blanco o cromo.
 */
export function NeoTribalRoki({ roki }: { roki: TribalRoki }) {
  const root = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState<Finish>("cromo");

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current;
        if (!el) return;
        gsap.set(el, { visibility: "visible" });
        if (performance.now() <= REVEAL_DEADLINE_MS) play(el);
        // El brillo del cromo pasa cada tanto, como luz sobre metal.
        gsap.fromTo(
          el.querySelector("[data-part=shine]"),
          { attr: { gradientTransform: "translate(-700 0)" } },
          {
            attr: { gradientTransform: "translate(700 0)" },
            duration: 1.4,
            ease: "power2.inOut",
            repeat: -1,
            repeatDelay: 2.6,
            delay: 1.6,
          },
        );
      });
    },
    { scope: root },
  );

  const replay = contextSafe((event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (!window.matchMedia(MOTION_OK).matches || !root.current) return;
    play(root.current);
  });

  return (
    <>
      <div
        ref={root}
        className="portada-roki portada-tribal"
        data-motion="roki"
        data-finish={finish}
        onPointerEnter={replay}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={VIEWBOX}
          role="img"
          aria-label="roki"
        >
          <defs>
            {/* Cromo: bandas claras y oscuras en diagonal, como metal pulido. */}
            <linearGradient
              id="tribal-chrome"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="-100"
              x2="180"
              y2="570"
            >
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.3" stopColor="#8d939b" />
              <stop offset="0.47" stopColor="#f5f7f9" />
              <stop offset="0.6" stopColor="#50565e" />
              <stop offset="0.8" stopColor="#c9ced5" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
            {/* El brillo que cruza: una franja blanca angosta que se desplaza. */}
            <linearGradient
              id="tribal-shine"
              data-part="shine"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="420"
              y2="260"
              gradientTransform="translate(-700 0)"
            >
              <stop offset="0.42" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.58" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {["tribal-ink", "tribal-shine-layer"].map((layer) => (
            <g key={layer} className={layer}>
              {roki.blades.map((piece) => (
                <path
                  key={piece.d}
                  data-part={layer === "tribal-ink" ? "blade" : undefined}
                  data-origin={origin(piece)}
                  d={piece.d}
                />
              ))}
              {roki.claws.map((piece) => (
                <path
                  key={piece.d}
                  data-part={layer === "tribal-ink" ? "claw" : undefined}
                  data-origin={origin(piece)}
                  d={piece.d}
                />
              ))}
              <path
                data-part={layer === "tribal-ink" ? "eye" : undefined}
                data-origin={origin(roki.eye)}
                d={roki.eye.d}
                fillRule="evenodd"
              />
            </g>
          ))}
        </svg>
      </div>

      <fieldset className="portada-finish">
        <legend className="portada-sr-only">Acabado</legend>
        {(["blanco", "cromo"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={finish === option}
            data-active={finish === option || undefined}
            onClick={() => setFinish(option)}
          >
            {option}
          </button>
        ))}
      </fieldset>
    </>
  );
}

function play(el: HTMLElement) {
  // La capa del brillo copia la de tinta: se mueve con ella.
  const parts = (name: string) => {
    const ink = Array.from(el.querySelectorAll(`[data-part=${name}]`));
    const shine = el.querySelector(".tribal-shine-layer");
    const twins = ink.map(
      (piece) =>
        shine?.querySelector(`[d="${piece.getAttribute("d")}"]`) ?? piece,
    );
    return ink.map((piece, i) => [piece, twins[i]]);
  };
  const timeline = gsap.timeline();
  const enter = (
    name: string,
    from: gsap.TweenVars,
    to: gsap.TweenVars,
    position: gsap.Position,
  ) => {
    parts(name).forEach(([piece, twin], index) => {
      const svgOrigin = piece.getAttribute("data-origin") ?? "0 0";
      timeline.fromTo(
        [piece, twin],
        { ...from, svgOrigin },
        { ...to, svgOrigin },
        index === 0 ? position : `<${to.stagger ?? 0.08}`,
      );
    });
  };
  // 1. Las hojas entran como un corte: de golpe, girando un poco.
  enter(
    "blade",
    { autoAlpha: 0, scale: 0.55, rotation: -14 },
    { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: "expo.out" },
    0,
  );
  // 2. Las garras crecen desde donde nacen, con un rebote seco.
  enter(
    "claw",
    { scale: 0 },
    { scale: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.07 },
    0.45,
  );
  // 3. Se abre el ojo, mirando a la derecha.
  enter(
    "eye",
    { scale: 0, rotation: -30 },
    { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(3)" },
    "-=0.1",
  );
  return timeline;
}
