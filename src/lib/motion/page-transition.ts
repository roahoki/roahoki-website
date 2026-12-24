/** Lo que dura una transición entre páginas (`transitions.css`), en segundos. */
const PAGE_TRANSITION = 0.42;

/**
 * Cuánto tiene que esperar una entrada para no correr encima de la transición
 * entre páginas, en segundos: 0 si se llegó cargando la página. Las dos juntas
 * obligan al navegador a volver a fotografiar la página en cada cuadro, y en un
 * celular eso se traba.
 */
export function pageTransitionDelay(): number {
  try {
    return document.documentElement.matches(":active-view-transition")
      ? PAGE_TRANSITION
      : 0;
  } catch {
    // Un navegador que no conoce el selector.
    return 0;
  }
}
