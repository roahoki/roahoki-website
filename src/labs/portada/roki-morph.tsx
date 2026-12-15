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
import { R_DURATION, R_MAIN, R_RHYTHM, R_STEM } from "./hand/r";
import { rhythmEase } from "./hand/rhythm";
import { type HandYear, YEAR_2026 } from "./hand/year-2026";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MorphSVGPlugin);

const [HEAD, SHOULDER, EYE] = MARK_PATHS;

/*
 * El año va debajo de roki, dentro del mismo dibujo: así escala con él y el
 * trazo es de la misma mano. Chico y fino, como una fecha anotada al pie.
 *
 * Si Joaquín escribió ese año a pulso (`hand/`), se usa el suyo. Si no, se arma
 * con los dígitos de `digits.ts`, torcidos con el pulso de `HAND_JITTER` y con
 * la línea subiendo un poco hacia la derecha.
 */
const HAND_YEARS: Partial<Record<number, HandYear>> = { 2026: YEAR_2026 };
/** El año a pulso, de su caja de 400 × 160 a las unidades de roki. */
const HAND_YEAR_SCALE = 0.5;
/** Grosor del año a pulso en su caja: 7 en unidades de roki. */
const HAND_YEAR_STROKE = 14;
/** La pausa en que la mano se levanta entre un dígito y otro, en ms. */
const PEN_LIFT = 140;
const YEAR_SCALE = 0.38;
const YEAR_ADVANCE = 46;
const YEAR_TOP = 606;
const YEAR_STROKE = 9;
const YEAR_RISE = 3;
/** El centro de roki, donde se centra el año. */
const MARK_CENTER_X = 238;
const VIEWBOX = {
  ...MARK_VIEWBOX,
  // El 1,1 deja lugar al dígito que la mano hace más grande; alcanza también
  // para el año a pulso.
  height: YEAR_TOP + DIGIT_CELL.height * YEAR_SCALE * 1.1 + 17 - MARK_VIEWBOX.y,
};

/*
 * El intro entero dura unos 1,2 s: un gesto rápido, no una espera. Todo se
 * acelera parejo, sin perder el ritmo de la mano de Joaquín.
 */
/** Cuánto tarda la mano en escribir la R: casi tres veces más rápido. */
const WRITE_R = R_DURATION * 0.4;
/** Lo que se queda la R en pantalla antes de volverse roki. */
const HOLD = 0.04;
/** Lo que tarda la R en inflarse hasta ser roki. */
const MORPH = 0.4;
/** Lo que tarda en dibujarse el ojo. */
const DRAW_EYE = 0.18;
/**
 * Cuánto tarda en escribirse el año, en segundos. El de Joaquín, con mouse,
 * tomó 5 s: se pasa a una firma de 0,4 s sin perder su ritmo.
 */
const WRITE_YEAR = { hand: 0.4, drawn: 0.35 } as const;

/*
 * El ojo sigue al cursor. Se mueve dentro de la cabeza: hacia la izquierda
 * tiene más lugar que hacia la derecha, donde ya está mirando en reposo.
 */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** El centro del ojo en reposo, en unidades de roki. */
const EYE_CENTER = { x: 303, y: 168 };
/** Cuánto se corre el ojo hacia cada lado, en unidades de roki. */
const EYE_REACH = { left: 58, right: 20, up: 40, down: 42 };
/** A cuántos píxeles del ojo el cursor ya lo lleva al borde. */
const EYE_FULL_AT = 320;

/**
 * roki al centro de la portada. Empieza desde el primer trazo: la mano de
 * Joaquín escribe su R de un solo gesto, la R se infla y se vuelve roki, se le
 * dibuja el ojo mirando a la derecha, la mano firma el año debajo y roki
 * parpadea. Después sigue parpadeando cada tanto y, con mouse, mira al cursor.
 *
 * El HTML del servidor trae a roki entero: es lo que se ve sin JS o con
 * movimiento reducido (sin parpadeo tampoco).
 */
export function RokiMorph({ year }: { year: number }) {
  const handYear = HAND_YEARS[year];
  const digits = String(year).split("");
  const yearWidth =
    (digits.length - 1) * YEAR_ADVANCE + DIGIT_CELL.width * YEAR_SCALE;
  const yearLeft = MARK_CENTER_X - yearWidth / 2;

  const root = useRef<HTMLDivElement>(null);
  const idle = useRef<gsap.core.Tween | null>(null);
  // El ojo sigue al cursor recién cuando terminó de dibujarse.
  const following = useRef(false);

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

  function settle() {
    following.current = true;
    scheduleBlink();
  }

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current;
        if (!el) return;
        gsap.set(el, { visibility: "visible" });
        if (performance.now() > REVEAL_DEADLINE_MS) settle();
        else play(el, handYear)?.eventCallback("onComplete", safeSettle);
        // Después del intro: `play` mata los tweens del ojo, y con ellos los
        // de la mirada si ya existieran.
        const stopFollowing = window.matchMedia(FINE_POINTER).matches
          ? followCursor(el, following)
          : undefined;
        return () => {
          idle.current?.kill();
          stopFollowing?.();
          following.current = false;
        };
      });
    },
    { scope: root },
  );

  // El parpadeo se reprograma desde callbacks de GSAP, fuera del contexto:
  // `contextSafe` lo mete adentro para que se limpie al desmontar.
  const safeScheduleBlink = contextSafe(scheduleBlink);
  const safeSettle = contextSafe(settle);

  return (
    <div ref={root} className="portada-roki" data-motion="roki">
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
        {handYear ? (
          <g
            data-part="year"
            strokeWidth={HAND_YEAR_STROKE}
            transform={`translate(${
              MARK_CENTER_X -
              (handYear.bounds.x + handYear.bounds.width / 2) * HAND_YEAR_SCALE
            } ${YEAR_TOP - handYear.bounds.y * HAND_YEAR_SCALE}) scale(${HAND_YEAR_SCALE})`}
          >
            {handYear.strokes.map((stroke) => (
              <path key={stroke.d} data-part="digit" d={stroke.d} />
            ))}
          </g>
        ) : (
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
        )}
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

/**
 * El ojo mira hacia el cursor: se corre dentro de la cabeza en su dirección,
 * más cuanto más lejos esté, hasta su borde. Si el cursor sale de la ventana,
 * vuelve a mirar a la derecha. Devuelve con qué dejar de seguirlo.
 */
function followCursor(
  el: HTMLElement,
  following: { current: boolean },
): () => void {
  const svg = el.querySelector("svg");
  const eye = el.querySelector("[data-part=eye]");
  if (!svg || !eye) return () => {};

  const toX = gsap.quickTo(eye, "x", { duration: 0.45, ease: "power3.out" });
  const toY = gsap.quickTo(eye, "y", { duration: 0.45, ease: "power3.out" });

  function look(event: PointerEvent) {
    if (!following.current || !svg || event.pointerType !== "mouse") return;
    // Dónde queda el ojo en reposo en la pantalla, sin contar su corrimiento.
    const box = svg.getBoundingClientRect();
    const scale = box.height / VIEWBOX.height;
    const dx = event.clientX - (box.left + (EYE_CENTER.x - VIEWBOX.x) * scale);
    const dy = event.clientY - (box.top + (EYE_CENTER.y - VIEWBOX.y) * scale);
    const distance = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, distance / EYE_FULL_AT);
    const nx = (dx / distance) * pull;
    const ny = (dy / distance) * pull;
    toX(nx * (nx < 0 ? EYE_REACH.left : EYE_REACH.right));
    toY(ny * (ny < 0 ? EYE_REACH.up : EYE_REACH.down));
  }
  function rest() {
    toX(0);
    toY(0);
  }

  window.addEventListener("pointermove", look);
  document.documentElement.addEventListener("pointerleave", rest);
  return () => {
    window.removeEventListener("pointermove", look);
    document.documentElement.removeEventListener("pointerleave", rest);
  };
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

function play(el: HTMLElement, handYear: HandYear | undefined) {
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
  gsap.set(eye, { autoAlpha: 0, scaleY: 1, x: 0, y: 0 });
  gsap.set(digits, { autoAlpha: 0, drawSVG: "0%" });
  gsap.set(body, { scale: 1, transformOrigin: "50% 60%" });

  // La mano: los dos trazos de la R uno tras otro, a velocidad constante y en
  // proporción a su largo, como un solo gesto. El ritmo de Joaquín se lo pone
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

  // La firma del año. Si es a pulso, cada dígito dura lo que tardó Joaquín y
  // sigue su ritmo, y entre uno y otro la mano se levanta un instante. Si no,
  // cada dígito dura según su largo, a velocidad pareja.
  const signature = gsap.timeline({ paused: true });
  digits.forEach((digit, index) => {
    const stroke = handYear?.strokes[index];
    signature.set(
      digit,
      { autoAlpha: 1 },
      index === 0 ? 0 : `+=${stroke ? PEN_LIFT : 90}`,
    );
    signature.to(
      digit,
      stroke
        ? {
            drawSVG: "100%",
            duration: stroke.duration,
            ease: rhythmEase(stroke.rhythm),
          }
        : { drawSVG: "100%", duration: lengthOf(digit, 400), ease: "none" },
    );
  });

  return (
    gsap
      .timeline()
      // 1. Una mano escribe la R de un solo gesto, desde el primer trazo.
      .add(
        pen.tweenFromTo(0, pen.duration(), {
          duration: WRITE_R,
          ease: rhythmEase(R_RHYTHM),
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
          duration: DRAW_EYE,
          ease: "power2.out",
          clearProps: undash,
        },
        `morph+=${MORPH - 0.08}`,
      )
      .set(eye, { autoAlpha: 1 }, "<0.03")
      // 4. La mano firma el año debajo, mientras se termina de dibujar el ojo.
      .add(
        signature.tweenFromTo(0, signature.duration(), {
          duration: handYear ? WRITE_YEAR.hand : WRITE_YEAR.drawn,
          ease: "sine.inOut",
        }),
        "<0.05",
      )
      .set(digits, { clearProps: undash })
      // 5. roki parpadea: está vivo.
      .add(blink(eye), "+=0.08")
  );
}
