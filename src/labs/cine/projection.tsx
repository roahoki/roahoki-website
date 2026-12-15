"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MOTION_OK } from "@/lib/motion/tokens";
import type { Scene, Screening } from "./content";
import { Grain } from "./house";
import { Leader } from "./leader";
import { SceneView } from "./scenes";
import { Timecode } from "./timecode";

/** Lo que se proyecta, en orden: el título, las escenas, créditos y fin. */
export type Reel =
  | { kind: "title" }
  | Scene
  | { kind: "credits" }
  | { kind: "fin" };

export function reelOf(screening: Screening): Reel[] {
  return [
    { kind: "title" },
    ...screening.scenes,
    { kind: "credits" },
    { kind: "fin" },
  ];
}

/** Escenas donde un clic en la pantalla es de la escena y no avanza. */
const INTERACTIVE = new Set<Reel["kind"]>(["video", "fin"]);
/** Desde cuántos píxeles un arrastre horizontal cuenta como swipe. */
const SWIPE = 50;

/**
 * Una función: la cuenta regresiva de la película, el título, las escenas,
 * los créditos y el FIN. Se pasa con un clic en la pantalla (el tercio
 * izquierdo vuelve), las flechas, la barra espaciadora o un swipe. Escape
 * vuelve a la cartelera.
 */
export function Projection({
  screening,
  next,
}: {
  screening: Screening;
  next: { slug: string; title: string };
}) {
  const router = useRouter();
  const reel = reelOf(screening);
  const [index, setIndex] = useState(0);
  // La cuenta regresiva corre solo con movimiento; sin JS ni movimiento, no.
  const [rolling, setRolling] = useState(false);
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    setRolling(window.matchMedia(MOTION_OK).matches);
  }, []);

  // Estable: si cambiara en cada render, la cuenta se reiniciaría.
  const stopRolling = useCallback(() => setRolling(false), []);

  const go = useCallback(
    (step: number) =>
      setIndex((current) =>
        Math.min(reel.length - 1, Math.max(0, current + step)),
      ),
    [reel.length],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") router.push("/cine");
      else if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, router]);

  const scene = reel[index];

  function onScreenClick(event: React.MouseEvent<HTMLDivElement>) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (INTERACTIVE.has(scene.kind)) return;
    const box = event.currentTarget.getBoundingClientRect();
    go(event.clientX - box.left < box.width / 3 ? -1 : 1);
  }

  return (
    <main className="cine-projection">
      <header className="cine-marquee">
        <Link href="/cine" className="cine-back">
          ← cartelera
        </Link>
        <span className="cine-now">
          {screening.title}
          {screening.year ? ` (${screening.year})` : ""}
        </span>
        <Timecode />
      </header>

      <div className="cine-hall">
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: el teclado se atiende en window (flechas y espacio). */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: la pantalla entera es la zona de toque, como en una historia. */}
        <div
          className="cine-screen"
          data-scene={scene.kind}
          onClick={onScreenClick}
          onPointerDown={(event) => {
            swipeStart.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (swipeStart.current === null) return;
            const dx = event.clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(dx) < SWIPE) return;
            swiped.current = true;
            go(dx < 0 ? 1 : -1);
          }}
        >
          {rolling ? (
            <Leader onDone={stopRolling} />
          ) : (
            <div className="cine-screen-content cine-cut" key={index}>
              <SceneView scene={scene} screening={screening} next={next} />
            </div>
          )}
          <Grain />
        </div>
        <div className="cine-beam" aria-hidden="true" />
      </div>

      <footer className="cine-controls">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Escena anterior"
        >
          ←
        </button>
        <span aria-live="polite">
          escena {String(index + 1).padStart(2, "0")} /{" "}
          {String(reel.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === reel.length - 1}
          aria-label="Escena siguiente"
        >
          →
        </button>
      </footer>
    </main>
  );
}
