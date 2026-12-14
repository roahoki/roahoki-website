"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { useRef } from "react";
import {
  MARK_PATHS,
  MARK_VIEWBOX,
  viewBoxAttr,
} from "@/components/brand/paths";
import {
  DURATION,
  EASE,
  MOTION_OK,
  REVEAL_DEADLINE_MS,
} from "@/lib/motion/tokens";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MorphSVGPlugin);

const [HEAD, SHOULDER, EYE] = MARK_PATHS;

/*
 * Las formas intermedias, en las unidades de la figura (477 × 539).
 *
 * El círculo empieza a la izquierda y gira hacia arriba, como la cabeza; así
 * al transformarse se abre por el mismo lado.
 */
const CIRCLE =
  "M18 270C18 148.5 116.5 50 238 50C359.5 50 458 148.5 458 270C458 391.5 359.5 490 238 490C116.5 490 18 391.5 18 270";

/*
 * La R en dos trazos que calzan con los de la figura:
 * - el ojo de la R y su pata salen en el mismo orden que la cabeza (sube por
 *   la izquierda, cruza arriba, baja por la derecha, vuelve hacia adentro) y
 *   la pata baja a la derecha como el hombro derecho;
 * - la parte baja del palo sube desde abajo a la izquierda, como el hombro
 *   izquierdo.
 */
const R_BOWL =
  "M90 300C90 210 90 120 90 40C180 40 250 40 290 40C350 40 392 90 392 170C392 250 340 300 270 300L200 300C280 380 380 470 440 539";
const R_STEM = "M90 539C90 460 90 380 90 300";

/**
 * El logo de roki al centro de la portada, que nace de un círculo vacío: el
 * círculo se dibuja, se vuelve una R y la R se vuelve el busto; al final se
 * dibuja el ojo, mirando a la derecha. Con el mouse encima se repite.
 *
 * El HTML del servidor trae el busto entero: es lo que se ve sin JS o con
 * movimiento reducido.
 */
export function RokiMorph() {
  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current;
        if (!el) return;
        gsap.set(el, { visibility: "visible" });
        if (performance.now() > REVEAL_DEADLINE_MS) return;
        intro.current = play(el);
      });
    },
    { scope: root },
  );

  const replay = contextSafe((event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (!window.matchMedia(MOTION_OK).matches) return;
    if (!root.current || intro.current?.isActive()) return;
    intro.current = play(root.current);
  });

  return (
    <div
      ref={root}
      className="portada-roki"
      data-motion="roki"
      onPointerEnter={replay}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBoxAttr(MARK_VIEWBOX)}
        fill="none"
        stroke="currentColor"
        strokeWidth={22}
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label="roki"
      >
        <path data-part="head" d={HEAD} />
        <path data-part="shoulder" d={SHOULDER} />
        <path data-part="eye" d={EYE} />
      </svg>
    </div>
  );
}

function play(el: HTMLElement) {
  const head = el.querySelector<SVGPathElement>("[data-part=head]");
  const shoulder = el.querySelector<SVGPathElement>("[data-part=shoulder]");
  const eye = el.querySelector<SVGPathElement>("[data-part=eye]");
  if (!head || !shoulder || !eye) return null;

  // DrawSVG deja un `stroke-dasharray` medido con el largo de ese momento; si
  // queda puesto mientras la forma cambia, el trazo se corta. Se borra al
  // terminar cada dibujo.
  const undash = { clearProps: "strokeDasharray,strokeDashoffset" };

  gsap.killTweensOf([head, shoulder, eye]);
  gsap.set(head, { morphSVG: CIRCLE, autoAlpha: 1 });
  gsap.set(shoulder, { morphSVG: R_STEM, autoAlpha: 0 });
  // Un trazo de largo cero con punta redonda igual pinta un punto.
  gsap.set(eye, { autoAlpha: 0 });

  return (
    gsap
      .timeline()
      // 1. Aparece el círculo vacío.
      .fromTo(
        head,
        { drawSVG: "0%" },
        { drawSVG: "100%", duration: DURATION.long * 1.4, ease: EASE.stroke },
      )
      .set(head, undash)
      // 2. El círculo se vuelve R: el ojo y la pata salen del círculo y el
      //    palo baja dibujándose.
      .to(
        head,
        { morphSVG: R_BOWL, duration: DURATION.long, ease: EASE.stroke },
        "+=0.35",
      )
      .fromTo(
        shoulder,
        { drawSVG: "0%" },
        {
          drawSVG: "100%",
          duration: DURATION.base,
          ease: EASE.stroke,
          ...undash,
        },
        "<0.35",
      )
      // Visible un instante después de arrancar: con largo cero, la punta
      // redonda pintaría un punto suelto.
      .set(shoulder, { autoAlpha: 1 }, "<0.05")
      // 3. La R se vuelve el busto: el ojo de la R se infla en la cabeza, la
      //    pata se vuelve el hombro derecho y el palo, el izquierdo.
      .to(
        head,
        { morphSVG: HEAD, duration: DURATION.long * 1.2, ease: EASE.stroke },
        "+=0.6",
      )
      .to(
        shoulder,
        {
          morphSVG: SHOULDER,
          duration: DURATION.long * 1.2,
          ease: EASE.stroke,
        },
        "<",
      )
      // 4. Se dibuja el ojo, mirando a la derecha.
      .fromTo(
        eye,
        { drawSVG: "0%" },
        {
          drawSVG: "100%",
          duration: DURATION.base,
          ease: EASE.stroke,
          ...undash,
        },
      )
      .set(eye, { autoAlpha: 1 }, "<0.05")
  );
}
