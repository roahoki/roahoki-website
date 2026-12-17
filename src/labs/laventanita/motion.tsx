"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { DURATION, EASE, MOTION_OK, STAGGER } from "@/lib/motion/tokens";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * El movimiento de la página, buscando sus `data-lv-*`:
 * - la portada se arma como un afiche: la frase sube, el vaso aparece y el
 *   logo se escribe de izquierda a derecha;
 * - lo marcado con `data-lv-rise` sube al entrar en pantalla.
 * Con movimiento reducido no corre nada y todo está en su lugar.
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: EASE.enter } });
        tl.from("[data-lv-cover-line]", {
          yPercent: 60,
          opacity: 0,
          duration: DURATION.long,
          stagger: STAGGER * 3,
        })
          .from(
            "[data-lv-cover-photo]",
            { scale: 0.9, opacity: 0, duration: DURATION.long },
            0.15,
          )
          .fromTo(
            "[data-lv-cover-logo]",
            { clipPath: "inset(0 100% 0 0)" },
            {
              clipPath: "inset(0 0% 0 0)",
              duration: DURATION.long * 1.4,
              ease: EASE.stroke,
            },
            0.35,
          );

        for (const el of gsap.utils.toArray<HTMLElement>("[data-lv-rise]")) {
          gsap.from(el, {
            y: 48,
            opacity: 0,
            duration: DURATION.long,
            ease: EASE.enter,
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        }
      });
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
