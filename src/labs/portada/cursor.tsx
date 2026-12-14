"use client";

import { useEffect, useRef } from "react";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const CLICKABLE = "a, button";

/**
 * Un punto de color que reemplaza la flecha y crece sobre lo clickeable.
 *
 * Solo con mouse: en una pantalla táctil no hay nada que seguir. Sigue al
 * puntero sin animación propia (se mueve con la mano), por eso no pasa por
 * GSAP ni por la preferencia de movimiento.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches) return;

    document.documentElement.dataset.portadaCursor = "";

    function move(event: PointerEvent) {
      if (!el || event.pointerType !== "mouse") return;
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.dataset.visible = "";
      const target = event.target as Element | null;
      el.toggleAttribute("data-hover", Boolean(target?.closest(CLICKABLE)));
    }
    function hide() {
      el?.removeAttribute("data-visible");
    }

    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      delete document.documentElement.dataset.portadaCursor;
    };
  }, []);

  return (
    <div ref={dot} className="portada-cursor" aria-hidden="true">
      <span />
    </div>
  );
}
