"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { DURATION, EASE, MOTION_OK, STAGGER } from "@/lib/motion/tokens";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Todo el movimiento de la página en un solo lugar. El contenido llega ya
 * renderizado del servidor y se anima buscando sus `data-lv-*`.
 *
 * Tres gestos, los tres sobre la idea de la ventana:
 * - la portada: al bajar, uno se acerca a la ventana hasta entrar al local;
 * - los sabores se escriben como con plumón en el vidrio;
 * - las fotos de los locales están detrás de dos hojas que se abren.
 *
 * Con movimiento reducido no corre nada: el CSS ya deja todo en su lugar.
 */
export function LaVentanitaMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const el = root.current;
        if (!el) return;

        const hero = el.querySelector<HTMLElement>("[data-lv-hero]");
        if (hero) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "+=110%",
              pin: true,
              scrub: true,
            },
          });
          // El origen del zoom es el hueco de la ventana en la foto, no el
          // centro: así uno entra por la ventana y no por la pared.
          tl.to(
            hero.querySelector("[data-lv-hero-media]"),
            { scale: 2.1, transformOrigin: "40% 34%", ease: EASE.scroll },
            0,
          )
            .to(
              hero.querySelectorAll("[data-lv-hero-brand]"),
              { opacity: 0, y: -40, ease: EASE.scroll },
              0,
            )
            .to(
              hero.querySelector("[data-lv-hero-enter]"),
              { opacity: 1, ease: EASE.scroll },
              0.4,
            );
        }

        const flavors = gsap.utils.toArray<HTMLElement>("[data-lv-write]", el);
        if (flavors.length) {
          gsap.fromTo(
            flavors,
            { clipPath: "inset(-20% 100% -20% 0)" },
            {
              clipPath: "inset(-20% 0% -20% 0)",
              duration: DURATION.long,
              ease: EASE.stroke,
              stagger: STAGGER * 4,
              scrollTrigger: { trigger: flavors[0], start: "top 80%" },
            },
          );
        }

        for (const frame of gsap.utils.toArray<HTMLElement>(
          "[data-lv-window]",
          el,
        )) {
          const left = frame.querySelector('[data-lv-shutter="left"]');
          const right = frame.querySelector('[data-lv-shutter="right"]');
          gsap.fromTo(
            [left, right],
            { rotateY: 0 },
            {
              rotateY: (i: number) => (i === 0 ? -105 : 105),
              duration: DURATION.long * 1.4,
              ease: EASE.enter,
              stagger: STAGGER * 2,
              scrollTrigger: { trigger: frame, start: "top 70%" },
            },
          );
        }
      });
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
