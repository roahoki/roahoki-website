"use client";

import { useEffect } from "react";

const CELL = 24;

/** Cuánto le falta a la última celda de la página para estar completa. */
export function gridTail(pageHeight: number): number {
  return (CELL - (pageHeight % CELL)) % CELL;
}

/**
 * Calza la cuadrícula de abajo de la página con la de la página. Su alto casi
 * nunca es un número entero de celdas y, sin esto, al llegar al final y tirar de
 * más se vería un corte en la hoja.
 */
export function GridPhase() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () =>
      root.style.setProperty(
        "--grid-tail",
        `${gridTail(document.body.offsetHeight)}px`,
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);
  return null;
}
