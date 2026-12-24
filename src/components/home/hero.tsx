"use client";

import Link from "next/link";
import { useRef } from "react";
import { SharedElement } from "@/components/motion/shared-element";
import { SectionWord } from "@/components/notebook/section-word";
import { LOGO_NAME } from "@/lib/motion/shared-names";
import { useHeroMotion } from "./hero-motion";
import { HandwrittenLogo, HeroIntro } from "./intro";
import { Roki } from "./roki";

/**
 * El hero de la home: el logo escrito a mano, roki enorme entrando por la
 * izquierda con la máquina que lo detecta, y el menú. Es de cliente por la
 * entrada y la mirada (GSAP sobre el DOM); no tiene estado propio.
 */
export function Hero() {
  const hero = useRef<HTMLElement>(null);
  useHeroMotion(hero);

  return (
    <section ref={hero} className="hero" data-cv aria-label="Inicio">
      <h1 className="hero-name">
        <span className="sr-only">roahoki</span>
        <SharedElement name={LOGO_NAME} kind="word">
          <HandwrittenLogo />
        </SharedElement>
      </h1>
      <HeroIntro />
      {/* El escenario de roki: en escritorio cubre todo el hero; en el
          celular es la banda de arriba y recorta a roki por abajo. */}
      <div className="hero-stage">
        <div className="hero-roki-wrap">
          <Roki />
        </div>
      </div>
      <div className="hero-copy">
        <nav className="hero-nav" aria-label="Secciones">
          <Link href="/experimentos">
            <SectionWord href="/experimentos">Experimentos</SectionWord>
          </Link>
          <Link href="/logbook">
            <SectionWord href="/logbook">Logbook</SectionWord>
          </Link>
          <a href="#sobre-mi">
            <SectionWord href="/#sobre-mi">Sobre mí</SectionWord>
          </a>
        </nav>
      </div>
    </section>
  );
}
