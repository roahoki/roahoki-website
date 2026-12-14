/**
 * El registro de un trazo a mano alzada, para pasar la letra de Joaquín a la
 * portada: la R de la que nace roki y el año que firma debajo.
 *
 * Se guarda todo lo que hace falta para rehacer el gesto, no solo la forma:
 * cada punto lleva su tiempo, así la animación puede escribir con el ritmo de
 * su mano (dónde frena, dónde acelera y cuánto levanta el lápiz entre trazos).
 */

export type TraceMode = "r" | "year";

/**
 * La caja en que se dibuja, en las unidades en que se va a usar: la R en las
 * de roki (477 × 539, porque se transforma en él) y el año en cuatro celdas de
 * dígito de 100 × 160 (las de `digits.ts`).
 */
export const TRACE_BOX: Record<TraceMode, { width: number; height: number }> = {
  r: { width: 477, height: 539 },
  year: { width: 400, height: 160 },
};

/**
 * Grosor del trazo en la caja, el mismo con que se va a ver: así se dibuja
 * viendo el resultado. El del año es el de `roki-morph.tsx` pasado a las
 * unidades de la celda (9 / 0,38).
 */
export const TRACE_STROKE: Record<TraceMode, number> = { r: 22, year: 24 };

/** x, y en unidades de la caja; t en ms desde el primer punto; presión 0 a 1. */
export type TracePoint = [x: number, y: number, t: number, pressure: number];
export type TraceStroke = TracePoint[];

export type Trace = {
  kind: TraceMode;
  box: { width: number; height: number };
  /** mouse, pen o touch: con el dedo el trazo es más grueso e impreciso. */
  pointer: string;
  strokes: TraceStroke[];
};

const round = (value: number) => Math.round(value * 10) / 10;

/** El texto que Joaquín copia y le pega al agente. */
export function serializeTrace(trace: Trace): string {
  return JSON.stringify({
    roahoki: "trazo",
    version: 1,
    kind: trace.kind,
    box: trace.box,
    pointer: trace.pointer,
    strokes: trace.strokes.map((stroke) =>
      stroke.map(([x, y, t, pressure]) => [
        round(x),
        round(y),
        Math.round(t),
        Math.round(pressure * 100) / 100,
      ]),
    ),
  });
}

/**
 * Un trazo como `d` de SVG, suavizado: una curva que pasa por el medio de cada
 * par de puntos, así no se notan los saltos entre eventos del puntero.
 */
export function strokeToPath(points: readonly TracePoint[]): string {
  if (points.length === 0) return "";
  const [first] = points;
  if (points.length === 1) return `M${round(first[0])} ${round(first[1])}l0 0`;
  if (points.length === 2) {
    const [, second] = points;
    return `M${round(first[0])} ${round(first[1])}L${round(second[0])} ${round(second[1])}`;
  }
  let d = `M${round(first[0])} ${round(first[1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${round(x)} ${round(y)} ${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
  }
  const last = points[points.length - 1];
  return `${d}L${round(last[0])} ${round(last[1])}`;
}

/** Los puntos de cada trazo hasta el instante `time` (para reproducir). */
export function strokesUntil(
  strokes: readonly TraceStroke[],
  time: number,
): TraceStroke[] {
  return strokes
    .map((stroke) => stroke.filter(([, , t]) => t <= time))
    .filter((stroke) => stroke.length > 0);
}

/** Cuánto duró el gesto completo, en ms. */
export function traceDuration(strokes: readonly TraceStroke[]): number {
  const last = strokes.at(-1)?.at(-1);
  return last ? last[2] : 0;
}
