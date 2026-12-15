"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, useState } from "react";
import { MOTION_OK } from "@/lib/motion/tokens";
import { houseLinks, type Screening } from "./content";
import { Grain, Seats } from "./house";

/** Lo que tardan en bajar las luces antes de entrar a una función, en ms. */
const LIGHTS_DOWN_MS = 380;

/**
 * La entrada del cine: la pantalla grande arriba, la cartelera abajo y las
 * butacas al fondo. Apuntar a una función la proyecta (solo texto: el título y
 * su línea); elegirla baja las luces y entra.
 */
export function Lobby({ screenings }: { screenings: readonly Screening[] }) {
  const router = useRouter();
  const [showing, setShowing] = useState<Screening | null>(null);
  const [lightsDown, setLightsDown] = useState(false);

  function enter(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    // Con teclas de abrir en otra pestaña, que el navegador haga lo suyo.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return;
    if (!window.matchMedia(MOTION_OK).matches) return;
    event.preventDefault();
    setLightsDown(true);
    window.setTimeout(() => router.push(`/cine/${slug}`), LIGHTS_DOWN_MS);
  }

  return (
    <main className="cine-lobby">
      <header className="cine-marquee">
        <span>roahoki presenta</span>
        <nav aria-label="Redes" className="cine-house-links">
          {houseLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="cine-hall">
        <div className="cine-screen cine-screen--lobby" aria-live="polite">
          <div className="cine-screen-content">
            {showing ? (
              <div className="cine-title-card" key={showing.slug}>
                <p className="cine-eyebrow">
                  {[showing.genre, showing.year].filter(Boolean).join(" · ")}
                </p>
                <p className="cine-title">{showing.title}</p>
                <p className="cine-logline">{showing.logline}</p>
              </div>
            ) : (
              <div className="cine-title-card">
                <p className="cine-eyebrow">en cartelera</p>
                <h1 className="cine-title cine-title--house">roahoki</h1>
                <p className="cine-logline">
                  {screenings.length} funciones. Elige una.
                </p>
              </div>
            )}
          </div>
          <Grain />
        </div>
        <div className="cine-beam" aria-hidden="true" />
      </div>

      <ol className="cine-bill">
        {screenings.map((screening, index) => (
          <li key={screening.slug}>
            <Link
              href={`/cine/${screening.slug}`}
              className="cine-bill-row"
              onPointerEnter={() => setShowing(screening)}
              onPointerLeave={() => setShowing(null)}
              onFocus={() => setShowing(screening)}
              onBlur={() => setShowing(null)}
              onClick={(event) => enter(event, screening.slug)}
            >
              <span className="cine-bill-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="cine-bill-title">{screening.title}</span>
              <span className="cine-bill-meta">
                {[screening.genre, screening.year].filter(Boolean).join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <Seats />
      <div
        className="cine-lights"
        data-down={lightsDown || undefined}
        aria-hidden="true"
      />
    </main>
  );
}
