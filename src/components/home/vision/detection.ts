/**
 * El lenguaje de la máquina: cajas, temblor y cadencia. Todo puro (sin DOM),
 * para que el hero, la ficha y la lectura de la home dibujen la detección
 * igual.
 */

export type Box = { x: number; y: number; w: number; h: number };

/** Cómo se dibujan las cajas: limpias como un detector, o a mano. */
export type BoxStyle = "machine" | "hand";

/**
 * Cuadros por segundo del detector. Va muy por debajo de los 60 del resto
 * para que se note que la máquina mira a su propio ritmo, a saltos, mientras
 * lo vivo (roki, las masas) se mueve continuo.
 */
export const DETECT_FPS = 10;

/**
 * Cuadros por segundo del trazo a mano cuando "hierve" (line boil): se
 * redibuja con otra semilla, como un dibujo animado cuadro a cuadro.
 */
export const BOIL_FPS = 8;

/** Generador pseudoaleatorio con semilla (mulberry32): mismo número, mismo temblor. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un número entre -1 y 1. */
function spread(rand: () => number): number {
  return rand() * 2 - 1;
}

/** La caja corrida y deformada unos pocos px: el detector nunca está quieto. */
export function jitter(box: Box, amount: number, rand: () => number): Box {
  return {
    x: box.x + spread(rand) * amount,
    y: box.y + spread(rand) * amount,
    w: box.w + spread(rand) * amount,
    h: box.h + spread(rand) * amount,
  };
}

/** La caja agrandada `pad` hacia cada lado. */
export function inflate(box: Box, pad: number): Box {
  return {
    x: box.x - pad,
    y: box.y - pad,
    w: box.w + pad * 2,
    h: box.h + pad * 2,
  };
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Caja de detector: un rectángulo exacto. */
export function machineBoxPath({ x, y, w, h }: Box): string {
  return `M${round(x)} ${round(y)}H${round(x + w)}V${round(y + h)}H${round(x)}Z`;
}

/**
 * Caja a mano: cuatro trazos sueltos, cada uno un poco curvo y que se pasa
 * de la esquina, como cuando se encierra algo con un plumón. `scale` ajusta
 * cuánto tiembla según el tamaño en que se dibuja.
 */
export function handBoxPath(
  { x, y, w, h }: Box,
  seed: number,
  scale = 1,
): string {
  const rand = seeded(seed);
  const corners: [number, number][] = [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const wobble = 2.5 * scale;
  const overshoot = 7 * scale;
  const bow = 3.5 * scale;
  let d = "";
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = corners[i];
    const [bx, by] = corners[(i + 1) % 4];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    // Cada trazo parte antes de la esquina y termina después.
    const start = overshoot * (0.3 + rand());
    const end = overshoot * (0.3 + rand());
    const sx = ax - ux * start + spread(rand) * wobble;
    const sy = ay - uy * start + spread(rand) * wobble;
    const ex = bx + ux * end + spread(rand) * wobble;
    const ey = by + uy * end + spread(rand) * wobble;
    // El control se sale de la recta hacia un lado: el trazo se arquea.
    const cx = (sx + ex) / 2 - uy * spread(rand) * bow;
    const cy = (sy + ey) / 2 + ux * spread(rand) * bow;
    d += `M${round(sx)} ${round(sy)}Q${round(cx)} ${round(cy)} ${round(ex)} ${round(ey)}`;
  }
  return d;
}

export function boxPath(
  box: Box,
  style: BoxStyle,
  seed: number,
  scale = 1,
): string {
  return style === "hand" ? handBoxPath(box, seed, scale) : machineBoxPath(box);
}

/** Una cruz de landmark centrada en (x, y). */
export function crossPath(x: number, y: number, size: number): string {
  const s = size / 2;
  return `M${round(x - s)} ${round(y)}H${round(x + s)}M${round(x)} ${round(y - s)}V${round(y + s)}`;
}

/** Confianza con dos decimales, como la escribe un detector: "0.97". */
export function formatConfidence(value: number): string {
  return Math.min(0.99, Math.max(0.01, value)).toFixed(2);
}
