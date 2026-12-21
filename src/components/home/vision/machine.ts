import gsap from "gsap";
import { DETECT_FPS } from "./detection";

/**
 * Corre lo vivo y lo de la máquina en el mismo reloj de GSAP: `frame` en cada
 * cuadro (lo orgánico, continuo) y `step` solo a DETECT_FPS (el detector, a
 * saltos). Devuelve la función que lo detiene.
 */
export function runMachine({
  step,
  frame,
}: {
  step: (tick: number) => void;
  frame?: (time: number) => void;
}): () => void {
  let last = Number.NEGATIVE_INFINITY;
  let tick = 0;
  const onTick = (time: number) => {
    frame?.(time);
    if (time - last >= 1 / DETECT_FPS) {
      last = time;
      tick += 1;
      step(tick);
    }
  };
  gsap.ticker.add(onTick);
  return () => gsap.ticker.remove(onTick);
}
