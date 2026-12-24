"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import type { RefObject } from "react";
import { MARK_VIEWBOX } from "@/components/brand/paths";
import {
  ENTER_OFFSET,
  MOTION_OK,
  REVEAL_DEADLINE_MS,
  STAGGER,
} from "@/lib/motion/tokens";
import { PILE_PATHS, WORD_VIEWBOX } from "./handwriting";
import {
  HEAD_SILHOUETTE_IN_WORD,
  ROKI_STROKE_IN_WORD,
  WIPE_BLEED,
} from "./intro";
import { EYE_CENTER } from "./roki";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MorphSVGPlugin);

/** Cuánto se corre el ojo hacia donde mira, en unidades del dibujo. */
const GAZE_REACH = 18;
/** En reposo, roki mira un poco a la derecha: hacia el texto. */
const GAZE_REST = 8;
/** La entrada se ve una vez por sesión; "repetir la entrada" la fuerza. */
const SEEN_KEY = "home-intro-seen";

/** Cuánto desenfoca el slime, en unidades de la palabra: más, más baboso. */
const GOO = 3.5;

/** Qué parte del trazo de la cabeza es la curva, sin el hombro, en %. */
function headShare(head: SVGPathElement) {
  const curve = head.cloneNode() as SVGPathElement;
  curve.setAttribute("d", head.dataset.curve ?? "");
  return (curve.getTotalLength() / head.getTotalLength()) * 100;
}

/**
 * La entrada, en unos 3,1 s hasta que termina de subir el texto:
 *
 * 0,00  "roahoki", a mano y centrado, se destapa de izquierda a derecha (wipe).
 * 0,36  las letras se amontonan un poco por encima del centro, primero las de
 *       las puntas, y se van derritiendo y pegando como slime (gooey).
 * 0,62  el montón se vuelve una masa que cae con rebote elástico (jelly) y
 *       respira: cambia de forma y se aplasta y estira (squash & stretch).
 * 1,12  la masa se estira hacia arriba (anticipation), se suelta el slime y
 *       toma la silueta de la cabeza de roki.
 * 1,66  la mancha se funde con el trazo (crossfade) mientras salen los hombros
 *       y se dibuja el ojo (line draw).
 * 2,10  roki crece desde su centro y, ya creciendo, se desliza a su lugar a la
 *       izquierda: un solo gesto (overlap), mientras aparecen el logo y el
 *       texto.
 *
 * Un toque o un clic la adelanta al final.
 */
function playIntro(el: HTMLElement) {
  const intro = el.querySelector<SVGSVGElement>(".hero-intro");
  const wipe = el.querySelector("[data-part=wipe]");
  const goo = el.querySelector("[data-part=goo]");
  const gooBlur = el.querySelector("[data-part=goo-blur]");
  const morph = el.querySelector<SVGPathElement>("[data-part=morph]");
  const letters = Array.from(
    el.querySelectorAll<SVGPathElement>(".hero-intro [data-letter]"),
  );
  const head = el.querySelector<SVGPathElement>("[data-part=intro-head]");
  const shoulder = el.querySelector("[data-part=intro-shoulder]");
  const eye = el.querySelector("[data-part=intro-eye]");
  const box = el.querySelector<SVGRectElement>("[data-part=intro-box]");
  const roki = el.querySelector<HTMLElement>(".hero-roki-wrap");
  const logo = el.querySelector<HTMLElement>(".hero-name");
  const copy = el.querySelector<HTMLElement>(".hero-copy");
  const items = el.querySelectorAll<HTMLElement>(".hero-nav > *");
  if (
    !intro ||
    !wipe ||
    !goo ||
    !gooBlur ||
    !morph ||
    !head ||
    !shoulder ||
    !eye ||
    !box ||
    !roki ||
    !logo ||
    !copy
  ) {
    return null;
  }

  // Al repetir, lo anterior se deshace; igual se limpia lo que pudo quedar
  // para medir desde cero. El `style` de roki también trae su pose: solo se
  // toca lo que anima GSAP.
  gsap.set([roki, logo, ...items], {
    clearProps: "transform,opacity,visibility",
  });
  gsap.set([logo, copy], { clearProps: "--cv-on" });

  // Adónde se amontonan las letras: el centro de la masa.
  const pile = morph.getBBox();
  const cx = pile.x + pile.width / 2;
  const cy = pile.y + pile.height / 2;
  // Un desorden fijo para cada letra, para que el montón no salga perfecto
  // pero sea siempre el mismo.
  const jitter = letters.map((_, i) => ({
    x: Math.sin(i * 2.3) * 14,
    y: Math.cos(i * 1.7) * 9,
    rotation: Math.sin(i * 3.1) * 35,
  }));

  // De dónde vuela roki: la caja de su dibujo en la entrada, contra la caja
  // del roki del hero. Se mide de centro a centro porque crece desde su
  // centro.
  const from = box.getBoundingClientRect();
  const to = roki.getBoundingClientRect();
  const start = {
    x: from.left + from.width / 2 - (to.left + to.width / 2),
    y: from.top + from.height / 2 - (to.top + to.height / 2),
    scale: from.height / to.height,
  };

  const tl = gsap.timeline();
  tl.set(intro, { autoAlpha: 1 })
    .set([roki, logo, ...items], { autoAlpha: 0 })
    // La capa de visión del texto y el logo (caja y etiqueta) se apaga: la
    // máquina los detecta recién cuando ya están, a saltos, no antes.
    .set([logo, copy], { "--cv-on": 0 })
    .set(morph, { scale: 0, transformOrigin: "50% 50%" })
    .set(head, { autoAlpha: 0, drawSVG: `0% ${headShare(head)}%` })
    .set(shoulder, { drawSVG: "100% 100%" })
    .set(eye, { drawSVG: "0%" })
    .set(gooBlur, { attr: { stdDeviation: 0 } })
    .fromTo(
      wipe,
      { attr: { width: 0 } },
      {
        attr: { width: WORD_VIEWBOX.width + WIPE_BLEED * 2 },
        duration: 0.35,
        ease: "power2.inOut",
      },
    )
    // Desde acá todo lo verde pasa por el filtro de slime.
    .set(goo, { attr: { filter: "url(#hero-intro-goo)" } }, 0.36)
    .to(gooBlur, { attr: { stdDeviation: GOO }, duration: 0.3 }, 0.36)
    // Las letras se amontonan: las puntas parten primero y llegan apuradas.
    .to(
      letters,
      {
        x: (i: number, target: SVGPathElement) => {
          const b = target.getBBox();
          return cx - (b.x + b.width / 2) + jitter[i].x;
        },
        y: (i: number, target: SVGPathElement) => {
          const b = target.getBBox();
          return cy - (b.y + b.height / 2) + jitter[i].y;
        },
        rotation: (i: number) => jitter[i].rotation,
        scale: 0.7,
        transformOrigin: "50% 50%",
        duration: 0.32,
        ease: "power3.in",
        stagger: { each: 0.025, from: "edges" },
      },
      0.38,
    )
    // El montón se funde: las letras se hunden en una masa que cae con rebote.
    .to(
      letters,
      { scale: 0.2, autoAlpha: 0, duration: 0.22, ease: "power2.in" },
      0.68,
    )
    .to(morph, { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.45)" }, 0.62)
    // La masa respira: cambia de forma y se aplasta y estira, como gelatina.
    .to(
      morph,
      { morphSVG: PILE_PATHS[1], duration: 0.24, ease: "sine.inOut" },
      0.74,
    )
    .to(
      morph,
      { morphSVG: PILE_PATHS[2], duration: 0.22, ease: "sine.inOut" },
      0.98,
    )
    .to(
      morph,
      {
        keyframes: [
          { scaleX: 1.18, scaleY: 0.84, duration: 0.14 },
          { scaleX: 0.9, scaleY: 1.1, duration: 0.14 },
          { scaleX: 1.06, scaleY: 0.95, duration: 0.12 },
        ],
        ease: "sine.inOut",
      },
      0.72,
    )
    // Anticipación: se estira hacia arriba antes de volverse roki.
    .to(
      morph,
      { scaleX: 0.9, scaleY: 1.14, duration: 0.12, ease: "power2.out" },
      1.12,
    )
    // De la masa sale roki. Primero la mancha toma la silueta de su cabeza,
    // de forma cerrada a forma cerrada, mientras se suelta el slime.
    .to(gooBlur, { attr: { stdDeviation: 0 }, duration: 0.4 }, 1.2)
    .set(goo, { attr: { filter: "none" } }, 1.6)
    .to(
      morph,
      {
        morphSVG: HEAD_SILHOUETTE_IN_WORD,
        scaleX: 1,
        scaleY: 1,
        duration: 0.5,
        ease: "power2.inOut",
      },
      1.2,
    )
    .to(
      morph,
      { attr: { "stroke-width": ROKI_STROKE_IN_WORD }, duration: 0.5 },
      1.2,
    )
    // Después, un fundido (crossfade): el trazo ya está debajo, justo en el
    // borde de la silueta, y la mancha se aclara hasta dejarlo solo. Los
    // hombros salen del cuello mientras tanto, así no hay un antes y un después.
    .set(head, { autoAlpha: 1 }, 1.7)
    .to(morph, { autoAlpha: 0, duration: 0.5, ease: "sine.inOut" }, 1.66)
    .to(head, { drawSVG: "0% 100%", duration: 0.45, ease: "power2.inOut" }, 1.7)
    .fromTo(
      shoulder,
      { drawSVG: "100% 100%" },
      { drawSVG: "0% 100%", duration: 0.45, ease: "power2.inOut" },
      1.7,
    )
    .to(eye, { drawSVG: "100%", duration: 0.4, ease: "power2.out" }, 1.78)
    // El relevo: se esconde la entrada y aparece el roki del hero justo donde
    // estaba. Crece desde su centro y, ya creciendo, se desliza a su lugar: el
    // tamaño y la posición van en tweens separados que se pisan, así no hay
    // una frenada entre crecer y desplazarse.
    .set(intro, { autoAlpha: 0 }, 2.1)
    // Tamaño y posición arrancan juntos en el punto de partida: si la
    // posición esperara sin valor, roki se vería un instante en su lugar final.
    .set(roki, { autoAlpha: 1, transformOrigin: "50% 50%", ...start }, 2.1)
    .to(roki, { scale: 1, duration: 0.95, ease: "power2.inOut" }, 2.1)
    .to(roki, { x: 0, y: 0, duration: 0.8, ease: "power3.inOut" }, 2.26)
    .to(logo, { autoAlpha: 1, duration: 0.3 }, 2.68)
    .fromTo(
      items,
      { y: ENTER_OFFSET, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.45,
        ease: "power3.out",
        stagger: STAGGER * 2,
        immediateRender: false,
      },
      2.58,
    )
    .to(logo, { "--cv-on": 1, duration: 0.24, ease: "steps(3)" }, 2.93)
    .to(copy, { "--cv-on": 1, duration: 0.24, ease: "steps(3)" }, 3.08);
  return tl;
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

/** Movimiento del hero: la entrada, la mirada y el parpadeo. */
export function useHeroMotion(hero: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = hero.current;
        if (!el) return;
        // Solo si la página recién cargó y no se vio en esta sesión: a quien
        // vuelve al inicio no se le repite.
        const seen = sessionStorage.getItem(SEEN_KEY) === "1";
        const play = !seen && performance.now() < REVEAL_DEADLINE_MS;
        gsap.set(el, { visibility: "visible" });
        if (!play) return;

        sessionStorage.setItem(SEEN_KEY, "1");
        const tl = playIntro(el);
        if (!tl) return;
        // Saltarla: un toque o un clic la lleva al final.
        const skip = () => tl.progress(1);
        el.addEventListener("pointerdown", skip, { once: true });
        tl.eventCallback("onComplete", () =>
          el.removeEventListener("pointerdown", skip),
        );
        return () => el.removeEventListener("pointerdown", skip);
      });
    },
    { scope: hero },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = hero.current;
        const svg = el?.querySelector<SVGSVGElement>(".hero-roki");
        const gaze = el?.querySelector("[data-part=gaze]");
        const eye = el?.querySelector("[data-part=eye]");
        const ray = el?.querySelector("[data-part=gaze-ray]");
        if (!svg || !gaze || !eye) return;

        // El ojo se corre hacia donde mira y, si está la capa de visión
        // computacional, el vector gira para apuntar ahí mismo.
        gsap.set(gaze, { x: GAZE_REST });
        if (ray)
          gsap.set(ray, { svgOrigin: `${EYE_CENTER.x} ${EYE_CENTER.y}` });
        const toX = gsap.quickTo(gaze, "x", { duration: 0.5, ease: "power3" });
        const toY = gsap.quickTo(gaze, "y", { duration: 0.5, ease: "power3" });
        const toAngle = ray
          ? gsap.quickTo(ray, "rotation", { duration: 0.5, ease: "power3" })
          : null;

        /** Mueve el ojo (y el vector, si está) hacia un punto de la pantalla. */
        function lookAt(x: number, y: number) {
          if (!svg) return;
          const box = svg.getBoundingClientRect();
          const scale = box.height / MARK_VIEWBOX.height;
          const eyeX = box.left + (EYE_CENTER.x - MARK_VIEWBOX.x) * scale;
          const eyeY = box.top + (EYE_CENTER.y - MARK_VIEWBOX.y) * scale;
          const dx = x - eyeX;
          const dy = y - eyeY;
          const length = Math.hypot(dx, dy) || 1;
          toX((dx / length) * GAZE_REACH);
          toY((dy / length) * GAZE_REACH * 0.7);
          toAngle?.((Math.atan2(dy, dx) * 180) / Math.PI);
        }

        function lookAtElement(target: Element | null | undefined) {
          if (!target) return;
          const box = target.getBoundingClientRect();
          lookAt(box.left + box.width / 2, box.top + box.height / 2);
        }

        // En el celular (por ancho, no solo por pantalla táctil: también en
        // un marco de celular con mouse) nadie hace de tracker con el dedo, así
        // que roki mira solo. En escritorio, con mouse, sigue al cursor.
        const auto = window.matchMedia(
          "(max-width: 720px), (hover: none)",
        ).matches;
        const onMove = (event: PointerEvent) => {
          if (!auto && event.pointerType === "mouse")
            lookAt(event.clientX, event.clientY);
        };
        window.addEventListener("pointermove", onMove);

        // Mirar solo: salta de un punto a otro y se queda mirando (sacadas).
        // A veces a un link, a veces al logo y muchas a cualquier lado, y de
        // vez en cuando hace dos saltos seguidos, como quien busca algo. Si
        // tocas un link, lo mira a él.
        let wander: gsap.core.Tween | null = null;
        const onTouch = (event: PointerEvent) => {
          lookAtElement((event.target as Element | null)?.closest("a"));
        };
        if (auto) {
          const links = Array.from(el?.querySelectorAll(".hero-nav > *") ?? []);
          const name = el?.querySelector(".hero-name");
          const glance = () => {
            const roll = Math.random();
            if (roll < 0.35) lookAtElement(gsap.utils.random(links));
            else if (roll < 0.5) lookAtElement(name);
            else
              lookAt(Math.random() * innerWidth, Math.random() * innerHeight);
            const twice = Math.random() < 0.25;
            wander = gsap.delayedCall(
              twice
                ? gsap.utils.random(0.25, 0.4)
                : gsap.utils.random(0.9, 2.6),
              glance,
            );
          };
          wander = gsap.delayedCall(1.2, glance);
          el?.addEventListener("pointerdown", onTouch);
        }

        // Parpadea cada tanto: está vivo. Los tweens nacen en callbacks,
        // fuera del contexto, así que se matan a mano al limpiar.
        let next: gsap.core.Tween | null = null;
        let current: gsap.core.Tween | null = null;
        const schedule = () => {
          next = gsap.delayedCall(gsap.utils.random(2.4, 5.5), () => {
            current = blink(eye).eventCallback("onComplete", schedule);
          });
        };
        next = gsap.delayedCall(1.8, () => {
          current = blink(eye).eventCallback("onComplete", schedule);
        });

        return () => {
          window.removeEventListener("pointermove", onMove);
          el?.removeEventListener("pointerdown", onTouch);
          wander?.kill();
          next?.kill();
          current?.kill();
          gsap.set(eye, { scaleY: 1 });
        };
      });
    },
    { scope: hero },
  );
}
