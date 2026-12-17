import { MOTION_OK } from "@/lib/motion/tokens";

/**
 * Si el visitante acepta movimiento. Los gestos de esta página responden a un
 * toque o a un cambio de hora, no a una entrada única, así que se pregunta en
 * el momento en vez de registrar una `gsap.matchMedia`: con movimiento
 * reducido, el mismo cambio ocurre con duración cero.
 */
export function motionOk(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;
}
