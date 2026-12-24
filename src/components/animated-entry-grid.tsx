"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { pageTransitionDelay } from "@/lib/motion/page-transition";
import { revealElapsedMs } from "@/lib/motion/reveal";
import { LOGBOOK_ENTRANCE, seenEntrances } from "@/lib/motion/seen";
import {
  DURATION,
  EASE,
  ENTER_OFFSET,
  MOTION_OK,
  REVEAL_DEADLINE_MS,
  STAGGER,
} from "@/lib/motion/tokens";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Desfase entre tarjetas: más que entre letras, porque cada una es más grande. */
const CARD_STAGGER = STAGGER * 2;

/** Un respiro para que el título se vea primero, sin dejar la página vacía. */
const FIRST_ENTER_DELAY = 0.05;

/** Cuánto más grande parte la foto dentro de su marco. */
const PHOTO_ZOOM = 1.12;

/** Cuánto se espera a que cargue una foto antes de destaparla igual, en s. */
const PHOTO_WAIT = 0.8;

/**
 * La grilla del listado del logbook. Cada foto se destapa de izquierda a
 * derecha detrás de una máscara (mask reveal), el mismo gesto con que se escribe
 * "roahoki" en la entrada del inicio, y su texto sube después. Las que se ven
 * entran escalonadas; las de más abajo, a medida que el scroll llega a ellas. En
 * las portadas tipográficas el número cuenta desde cero.
 *
 * Recibe los `<li data-motion="card">` ya renderizados en el servidor: solo la
 * lista baja al cliente, las tarjetas siguen siendo Server Components.
 *
 * Se ve una sola vez por carga (`seenEntrances`): al volver de una nota todo
 * está en su lugar. Con movimiento reducido o sin JS, también.
 */
export function AnimatedEntryGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // El `contextSafe` de este contexto y no el de `useGSAP`: `enter` se
      // llama también acá mismo, y uno de afuera metería a este contexto
      // dentro de sí mismo (GSAP se va en una recursión infinita).
      mm.add(MOTION_OK, (_context, contextSafe) => {
        const el = root.current;
        if (!el || !contextSafe) return;

        const cards = Array.from(
          el.querySelectorAll<HTMLElement>("[data-motion=card]"),
        );
        gsap.set(cards, { visibility: "visible" });

        // Al volver de una nota, todo está en su lugar: la foto que se abrió
        // vuelve a su tarjeta, y esa tarjeta no puede estar escondida
        // esperando el scroll.
        if (seenEntrances.has(LOGBOOK_ENTRANCE)) return;
        // En el próximo cuadro y no ahora: en desarrollo React monta dos veces,
        // y la segunda la daría por vista.
        gsap.delayedCall(0, () => seenEntrances.add(LOGBOOK_ENTRANCE));

        // Desde que el listado entró al DOM y no desde que cargó la página:
        // también se destapa al llegar navegando desde el inicio.
        const late =
          cards.length > 0 && revealElapsedMs(cards[0]) > REVEAL_DEADLINE_MS;
        const inView = cards.filter(
          (card) => card.getBoundingClientRect().top < window.innerHeight,
        );
        const below = cards.filter((card) => !inView.includes(card));
        // Tarde, lo que ya se ve se queda quieto: el respaldo del CSS ya lo
        // mostró. Lo de más abajo nadie lo vio todavía y puede entrar.
        const animated = late ? below : cards;

        const counters = animated.flatMap(countersOf);
        for (const card of animated) hide(card);
        for (const counter of counters) setCount(counter, 0);

        const waiting = new AbortController();
        const enter = contextSafe((batch: Element[], delay = 0) => {
          batch.forEach((card, i) => {
            const tl = reveal(card).delay(delay + i * CARD_STAGGER);
            const image = card.querySelector("img");
            if (!image || image.complete) return;
            // Destapar una foto que no ha llegado es destapar un hueco.
            tl.pause();
            const play = () => tl.play();
            image.addEventListener("load", play, {
              once: true,
              signal: waiting.signal,
            });
            gsap.delayedCall(PHOTO_WAIT, play);
          });
        });

        if (!late && inView.length > 0)
          enter(inView, FIRST_ENTER_DELAY + pageTransitionDelay());
        if (below.length > 0) {
          ScrollTrigger.batch(below, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => enter(batch),
          });
        }

        // Si se revierte a mitad de camino (se desmonta, o el visitante pide
        // reducir el movimiento), los números vuelven a su valor real.
        return () => {
          waiting.abort();
          for (const counter of counters) restoreCount(counter);
        };
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className={className}>
      {children}
    </ul>
  );
}

/** La foto, su imagen y los textos de una tarjeta. */
function partsOf(card: Element) {
  return {
    frame: card.querySelectorAll("[data-reveal=photo]"),
    image: card.querySelectorAll("[data-reveal=photo] img"),
    text: card.querySelectorAll("[data-reveal=text]"),
    vision: card.querySelectorAll("[data-reveal=vision]"),
  };
}

function hide(card: Element) {
  const { frame, image, text, vision } = partsOf(card);
  gsap.set(frame, { clipPath: "inset(0% 100% 0% 0%)" });
  // Una portada tipográfica no tiene imagen: GSAP avisa si no le llega nada.
  if (image.length > 0) gsap.set(image, { scale: PHOTO_ZOOM });
  gsap.set(text, { opacity: 0, y: ENTER_OFFSET });
  if (vision.length > 0) gsap.set(vision, { opacity: 0 });
}

function reveal(card: Element) {
  const { frame, image, text, vision } = partsOf(card);
  const tl = gsap.timeline();
  tl.to(frame, {
    clipPath: "inset(0% 0% 0% 0%)",
    duration: DURATION.long,
    ease: EASE.stroke,
    // Sin máscara al terminar: también recortaría la caja del foco y la del
    // mouse, que van por fuera de la foto.
    clearProps: "clipPath",
  });
  // La foto se asienta mientras se destapa: parece una ventana que se abre
  // sobre ella y no un borde que pasa por encima.
  if (image.length > 0) {
    tl.to(
      image,
      {
        scale: 1,
        duration: DURATION.long,
        ease: EASE.enter,
        clearProps: "transform",
      },
      0,
    );
  }
  tl.to(
    text,
    {
      opacity: 1,
      y: 0,
      duration: DURATION.base,
      ease: EASE.enter,
      stagger: STAGGER,
      clearProps: "transform,opacity",
    },
    DURATION.long / 3,
  );
  // La máquina mira la foto recién cuando está entera, a saltos.
  if (vision.length > 0) {
    tl.to(vision, {
      opacity: 1,
      duration: 0.24,
      ease: "steps(3)",
      clearProps: "opacity",
    });
  }
  for (const counter of countersOf(card)) tl.add(countUp(counter), 0);
  return tl;
}

function countersOf(card: Element) {
  return Array.from(card.querySelectorAll<HTMLElement>("[data-motion=count]"));
}

/** El número real de cada contador: mientras cuenta, el texto es otro. */
const finalCounts = new WeakMap<HTMLElement, string>();

function setCount(counter: HTMLElement, value: number) {
  if (!finalCounts.has(counter)) {
    finalCounts.set(counter, counter.textContent ?? "");
  }
  counter.textContent = String(value);
}

function restoreCount(counter: HTMLElement) {
  const final = finalCounts.get(counter);
  if (final !== undefined) counter.textContent = final;
}

function countUp(counter: HTMLElement) {
  const state = { value: 0 };
  return gsap.to(state, {
    value: Number(finalCounts.get(counter)),
    duration: DURATION.long,
    ease: EASE.enter,
    snap: { value: 1 },
    onUpdate: () => setCount(counter, state.value),
  });
}
