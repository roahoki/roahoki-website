"use client";

import { useEffect, useRef } from "react";

const FPS = 24;

/**
 * El código de tiempo de la proyección, a 24 cuadros por segundo, desde que se
 * abrió la función. Escribe directo en el DOM: no hace falta un render por
 * cuadro.
 */
export function Timecode() {
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    function tick(now: number) {
      if (out.current) out.current.textContent = format(now - start);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span ref={out} className="cine-timecode" aria-hidden="true">
      {format(0)}
    </span>
  );
}

export function format(ms: number) {
  const frames = Math.floor((ms / 1000) * FPS);
  const two = (n: number) => String(n).padStart(2, "0");
  const seconds = Math.floor(frames / FPS);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
    frames % FPS,
  ]
    .map(two)
    .join(":");
}
