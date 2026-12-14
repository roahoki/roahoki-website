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
import { MOTION_OK, REVEAL_DEADLINE_MS } from "@/lib/motion/tokens";
import { DIGIT_CELL, DIGIT_PATHS, HAND_JITTER } from "./digits";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MorphSVGPlugin);

const [HEAD, SHOULDER, EYE] = MARK_PATHS;

/*
 * La R, escrita a mano con el mismo trazo de roki (en sus unidades, 477 × 539).
 *
 * El trazo de la cabeza de roki ya es una R cursiva: sube por la izquierda,
 * da la vuelta por arriba, baja por la derecha, vuelve hacia adentro y sale en
 * diagonal hacia abajo (el hombro derecho). Esta R recorre ese mismo camino con
 * los mismos tramos (cuatro curvas, una recta y una curva), así cada parte de
 * la letra se vuelve la parte de roki que le corresponde y nada se cruza:
 *
 * - el palo sube inclinado, como el hombro izquierdo en que se convierte;
 * - el ojo de la R se infla y se vuelve la cabeza;
 * - el remate donde el ojo vuelve al palo es el "pico" del cuello de roki;
 * - la pata cae en curva, igual que el hombro derecho.
 */
const R_STEM = "M70 528C78 470 94 390 112 322";
const R_MAIN =
  "M112 322C120 280 128 230 134 180C142 110 150 52 214 46C300 38 372 80 368 150C364 228 270 282 140 298L176 300C268 330 400 430 446 524";

/*
 * El año va debajo de roki, dentro del mismo dibujo: así escala con él y el
 * trazo es de la misma mano. Chico y fino, como una fecha anotada al pie: la
 * línea sube un poco hacia la derecha, como cuando se firma rápido.
 */
const YEAR_SCALE = 0.38;
const YEAR_ADVANCE = 46;
const YEAR_TOP = 606;
const YEAR_STROKE = 9;
const YEAR_RISE = 3;
/** El centro de roki, donde se centra el año. */
const MARK_CENTER_X = 238;
const VIEWBOX = {
  ...MARK_VIEWBOX,
  // El 1,1 deja lugar al dígito que la mano hace más grande.
  height: YEAR_TOP + DIGIT_CELL.height * YEAR_SCALE * 1.1 + 17 - MARK_VIEWBOX.y,
};

/** Cuánto tarda la mano en escribir la R entera, en segundos. */
const WRITE = 1.35;
/** Lo que se queda la R en pantalla antes de volverse roki. */
const HOLD = 0.35;
/** Lo que tarda la R en inflarse hasta ser roki. */
const MORPH = 1.05;
/** Cuánto tarda la mano en escribir el año. */
const WRITE_YEAR = 0.8;

/**
 * roki al centro de la portada. Empieza desde el primer trazo: una mano escribe
 * una R de un solo gesto, la R se infla y se vuelve roki, se le dibuja el ojo
 * mirando a la derecha, la mano firma el año debajo y roki parpadea. Después
 * sigue parpadeando cada tanto, y con el mouse encima se vuelve a escribir.
 *
 * El HTML del servidor trae a roki entero: es lo que se ve sin JS o con
 * movimiento reducido (sin parpadeo tampoco).
 */
export function RokiMorph({ year }: { year: number }) {
  const digits = String(year).split("");
  const yearWidth =
    (digits.length - 1) * YEAR_ADVANCE + DIGIT_CELL.width * YEAR_SCALE;
  const yearLeft = MARK_CENTER_X - yearWidth / 2;

  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const idle = useRef<gsap.core.Tween | null>(null);

  // Versiones simples, para llamar desde dentro del contexto de useGSAP.
  // Desde un callback de GSAP o un evento se usan las `safe`: llamar una
  // `contextSafe` desde su propio contexto lo anida en sí mismo y revienta.
  function scheduleBlink() {
    idle.current?.kill();
    idle.current = gsap.delayedCall(gsap.utils.random(2.6, 6), () => {
      const eye = root.current?.querySelector("[data-part=eye]");
      if (eye) blink(eye).eventCallback("onComplete", safeScheduleBlink);
    });
  }

  function start(el: HTMLElement) {
    idle.current?.kill();
    const timeline = play(el);
    timeline?.eventCallback("onComplete", safeScheduleBlink);
    intro.current = timeline;
  }

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current;
        if (!el) return;
        gsap.set(el, { visibility: "visible" });
        if (performance.now() > REVEAL_DEADLINE_MS) scheduleBlink();
        else start(el);
        return () => idle.current?.kill();
      });
    },
    { scope: root },
  );

  // El parpadeo se reprograma desde callbacks de GSAP, fuera del contexto:
  // `contextSafe` lo mete adentro para que se limpie al desmontar.
  const safeScheduleBlink = contextSafe(scheduleBlink);

  const replay = contextSafe((event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (!window.matchMedia(MOTION_OK).matches) return;
    if (!root.current || intro.current?.isActive()) return;
    start(root.current);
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
        viewBox={viewBoxAttr(VIEWBOX)}
        fill="none"
        stroke="currentColor"
        strokeWidth={22}
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={`roki, ${year}`}
      >
        <g data-part="body">
          <path data-part="shoulder" d={SHOULDER} />
          <path data-part="head" d={HEAD} />
          <path data-part="eye" d={EYE} />
        </g>
        <g data-part="year">
          {digits.map((digit, index) => {
            const hand = HAND_JITTER[index % HAND_JITTER.length];
            const scale = YEAR_SCALE * hand.scale;
            const x = yearLeft + index * YEAR_ADVANCE + hand.dx;
            const y = YEAR_TOP + hand.dy - index * YEAR_RISE;
            const cx = (DIGIT_CELL.width / 2) * scale;
            const cy = (DIGIT_CELL.height / 2) * scale;
            return (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: un año repite dígitos y no cambia de orden.
                key={index}
                data-part="digit"
                transform={`translate(${x} ${y}) rotate(${hand.rotate} ${cx} ${cy}) scale(${scale})`}
                // Dividido por la escala para que quede en las unidades de
                // roki y no se achique con el dígito.
                strokeWidth={YEAR_STROKE / scale}
                d={DIGIT_PATHS[digit]}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/** Largo de un trazo, para que la mano avance a la misma velocidad en los dos. */
function lengthOf(path: SVGPathElement, fallback: number) {
  try {
    return path.getTotalLength() || fallback;
  } catch {
    // jsdom no mide trazos.
    return fallback;
  }
}

function blink(eye: Element) {
  return gsap.to(eye, {
    scaleY: 0.08,
    transformOrigin: "50% 55%",
    duration: 0.07,
    ease: "power1.in",
    yoyo: true,
    repeat: 1,
  });
}

function play(el: HTMLElement) {
  const body = el.querySelector<SVGGElement>("[data-part=body]");
  const head = el.querySelector<SVGPathElement>("[data-part=head]");
  const shoulder = el.querySelector<SVGPathElement>("[data-part=shoulder]");
  const eye = el.querySelector<SVGPathElement>("[data-part=eye]");
  const digits = Array.from(
    el.querySelectorAll<SVGPathElement>("[data-part=digit]"),
  );
  if (!body || !head || !shoulder || !eye) return null;

  // DrawSVG deja un `stroke-dasharray` medido con el largo de ese momento; si
  // queda puesto mientras la forma cambia, el trazo se corta.
  const undash = "strokeDasharray,strokeDashoffset";

  gsap.killTweensOf([body, head, shoulder, eye, ...digits]);
  gsap.set(shoulder, { morphSVG: R_STEM, autoAlpha: 1 });
  gsap.set(head, { morphSVG: R_MAIN, autoAlpha: 0 });
  gsap.set([shoulder, head], { drawSVG: "0%" });
  gsap.set(eye, { autoAlpha: 0, scaleY: 1 });
  gsap.set(digits, { autoAlpha: 0, drawSVG: "0%" });
  gsap.set(body, { scale: 1, transformOrigin: "50% 60%" });

  // La mano: los dos trazos de la R uno tras otro, a velocidad constante y en
  // proporción a su largo, como un solo gesto. El ritmo se lo pone
  // `tweenFromTo` a todo el gesto, no a cada trazo.
  const stemLength = lengthOf(shoulder, 210);
  const mainLength = lengthOf(head, 1180);
  const pen = gsap
    .timeline({ paused: true })
    .to(shoulder, { drawSVG: "100%", duration: stemLength, ease: "none" })
    // Visible recién cuando la mano llega: con largo cero, la punta redonda
    // pintaría un punto adelantado.
    .set(head, { autoAlpha: 1 })
    .to(head, { drawSVG: "100%", duration: mainLength, ease: "none" });

  // La firma del año, igual: cada dígito dura según su largo, y entre uno y
  // otro la mano se levanta un instante para pasar al siguiente.
  const signature = gsap.timeline({ paused: true });
  for (const digit of digits) {
    const length = lengthOf(digit, 400);
    signature
      .set(digit, { autoAlpha: 1 }, "+=90")
      .to(digit, { drawSVG: "100%", duration: length, ease: "none" });
  }

  return (
    gsap
      .timeline()
      // 1. Una mano escribe la R de un solo gesto, desde el primer trazo.
      .add(
        pen.tweenFromTo(0, pen.duration(), {
          duration: WRITE,
          // Casi parejo: la mano arranca de una (sin esperar) y frena apenas al
          // final de la pata.
          ease: "sine.out",
        }),
      )
      .set([shoulder, head], { clearProps: undash })
      // 2. La R se infla y se vuelve roki. El palo se inclina un poco antes
      //    que el resto, y todo el dibujo toma aire y lo suelta.
      .addLabel("morph", `+=${HOLD}`)
      .to(
        shoulder,
        { morphSVG: SHOULDER, duration: MORPH * 0.9, ease: "power3.inOut" },
        "morph",
      )
      .to(
        head,
        { morphSVG: HEAD, duration: MORPH, ease: "power3.inOut" },
        "morph+=0.08",
      )
      .to(
        body,
        {
          keyframes: [
            { scale: 1.045, duration: MORPH * 0.55, ease: "power2.out" },
            { scale: 1, duration: MORPH * 0.6, ease: "back.out(2.5)" },
          ],
        },
        "morph+=0.1",
      )
      // 3. Se dibuja el ojo, mirando a la derecha.
      .fromTo(
        eye,
        { drawSVG: "0%" },
        {
          drawSVG: "100%",
          duration: 0.42,
          ease: "power2.out",
          clearProps: undash,
        },
        `morph+=${MORPH - 0.12}`,
      )
      .set(eye, { autoAlpha: 1 }, "<0.03")
      // 4. La mano firma el año debajo.
      .add(
        signature.tweenFromTo(0, signature.duration(), {
          duration: WRITE_YEAR,
          ease: "sine.inOut",
        }),
        "+=0.05",
      )
      .set(digits, { clearProps: undash })
      // 5. roki parpadea: está vivo.
      .add(blink(eye), "+=0.25")
  );
}
