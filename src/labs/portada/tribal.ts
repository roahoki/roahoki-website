import { MARK_PATHS } from "@/components/brand/paths";

/**
 * roki neo tribal: la misma silueta (cabeza, pico del cuello, hombros y el ojo
 * mirando a la derecha), pero en vez del trazo de plumón, formas rellenas como
 * de tatuaje. Se arma a partir de las líneas centrales de roki:
 *
 * - hojas: tramos de la línea con un ancho que se hincha y se afila hasta
 *   terminar en punta; se montan unas sobre otras, corridas, para que se
 *   entrelacen;
 * - garras: nacen anchas del borde y se curvan hasta una punta fina;
 * - el ojo: una almendra afilada con la pupila calada, apuntando a la derecha.
 *
 * Todo sale de cuentas y no de un dibujo fijo: cambiar el estilo es cambiar
 * los números de `BLADES` y `CLAWS`.
 */

type Point = readonly [number, number];
type Segment = readonly [Point, Point, Point, Point];

/** Lee un `d` con M, C y L absolutos (los de roki) como curvas cúbicas. */
function parse(d: string): Segment[] {
  const tokens = d.match(/[MCL]|-?[\d.]+/g) ?? [];
  const segments: Segment[] = [];
  let i = 0;
  let current: Point = [0, 0];
  const point = (): Point => [
    Number.parseFloat(tokens[i++]),
    Number.parseFloat(tokens[i++]),
  ];
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "M") current = point();
    else if (command === "C") {
      const segment: Segment = [current, point(), point(), point()];
      segments.push(segment);
      current = segment[3];
    } else if (command === "L") {
      const end = point();
      const lerp = (k: number): Point => [
        current[0] + (end[0] - current[0]) * k,
        current[1] + (end[1] - current[1]) * k,
      ];
      segments.push([current, lerp(1 / 3), lerp(2 / 3), end]);
      current = end;
    }
  }
  return segments;
}

function bezier([a, b, c, d]: Segment, u: number): Point {
  const m = 1 - u;
  const w = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u];
  return [
    w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0],
    w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1],
  ];
}

type Line = { points: Point[]; lengths: number[]; total: number };

/** Una línea como puntos con su largo acumulado, para ubicarse por fracción. */
function sample(d: string, steps = 60): Line {
  const raw: Point[] = [];
  const segments = parse(d);
  for (const segment of segments) {
    for (let j = 0; j < steps; j++) raw.push(bezier(segment, j / steps));
  }
  raw.push(segments[segments.length - 1][3]);
  const points: Point[] = [raw[0]];
  for (const p of raw.slice(1)) {
    const last = points[points.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.5) points.push(p);
  }
  const lengths = [0];
  for (let k = 1; k < points.length; k++) {
    const [a, b] = [points[k - 1], points[k]];
    lengths.push(lengths[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
}

/** El punto y la dirección de la línea en la fracción `s` de su largo. */
function at(line: Line, s: number) {
  const target = s * line.total;
  let k = line.lengths.findIndex((length) => length >= target);
  if (k <= 0) k = 1;
  const [a, b] = [line.points[k - 1], line.points[k]];
  const span = line.lengths[k] - line.lengths[k - 1] || 1;
  const f = (target - line.lengths[k - 1]) / span;
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return {
    point: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] as Point,
    tangent: [(b[0] - a[0]) / size, (b[1] - a[1]) / size] as Point,
  };
}

const fixed = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

type BladeOptions = {
  /** Dónde está lo más ancho, de 0 a 1. */
  peak?: number;
  /** Cuánto se afila: más alto, puntas más largas y finas. */
  sharpness?: number;
  /** Corrimiento hacia un lado de la línea, en anchos: entrelaza las hojas. */
  shift?: number;
};

/** Una hoja: el tramo [from, to] de la línea, hinchado y en punta. */
function blade(
  line: Line,
  from: number,
  to: number,
  width: number,
  { peak = 0.5, sharpness = 1.3, shift = 0 }: BladeOptions = {},
) {
  const left: Point[] = [];
  const right: Point[] = [];
  const steps = 80;
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    const { point, tangent } = at(line, from + (to - from) * u);
    const normal: Point = [-tangent[1], tangent[0]];
    const rise = u < peak ? u / peak : (1 - u) / (1 - peak);
    const w = width * Math.sin((rise ** sharpness * Math.PI) / 2);
    const c: Point = [
      point[0] + normal[0] * shift * w,
      point[1] + normal[1] * shift * w,
    ];
    left.push([c[0] + (normal[0] * w) / 2, c[1] + (normal[1] * w) / 2]);
    right.push([c[0] - (normal[0] * w) / 2, c[1] - (normal[1] * w) / 2]);
  }
  return `M${[...left, ...right.reverse()].map(fixed).join("L")}Z`;
}

type ClawOptions = {
  /** 1 hacia un lado de la línea, -1 hacia el otro. */
  side?: 1 | -1;
  /** Cuánto se tumba la garra a lo largo de la línea (negativo: hacia atrás). */
  sweep?: number;
};

/** Una garra: nace ancha del borde y se curva hasta una punta fina. */
function claw(
  line: Line,
  s: number,
  length: number,
  width: number,
  { side = 1, sweep = 0.7 }: ClawOptions = {},
) {
  const { point, tangent } = at(line, s);
  const normal: Point = [-tangent[1] * side, tangent[0] * side];
  const local = (out: number, along: number): Point => [
    point[0] + normal[0] * out + tangent[0] * along,
    point[1] + normal[1] * out + tangent[1] * along,
  ];
  const spine = `M${fixed(local(-width * 0.25, -width * 0.2))}C${fixed(
    local(length * 0.45, -length * 0.05),
  )} ${fixed(local(length * 0.85, length * sweep * 0.4))} ${fixed(
    local(length * 0.83, length * sweep),
  )}`;
  return {
    d: blade(sample(spine, 80), 0, 1, width, { peak: 0.0001, sharpness: 1.25 }),
    /** Donde nace: desde ahí crece al animarse. */
    base: point,
  };
}

const [HEAD, SHOULDER] = MARK_PATHS;

/**
 * El ojo y la pupila calada (se pintan con `fill-rule: evenodd`): una almendra
 * que apunta arriba a la derecha y una pupila afilada en la misma dirección.
 */
const EYE =
  "M250 196C266 140 306 102 360 80C344 136 306 186 250 196ZM288 170C304 146 324 126 350 110C336 136 316 158 288 170Z";

export type TribalPiece = { d: string; origin: Point };

export type TribalRoki = {
  blades: TribalPiece[];
  claws: TribalPiece[];
  eye: TribalPiece;
};

/** Arma el roki neo tribal. Son cuentas puras: da lo mismo en el servidor. */
export function tribalRoki(): TribalRoki {
  const head = sample(HEAD);
  const shoulder = sample(SHOULDER);
  const pieceOf = (d: string, line: Line, s: number): TribalPiece => ({
    d,
    origin: at(line, s).point,
  });
  const blades = [
    pieceOf(blade(head, 0, 0.31, 44, { peak: 0.55, shift: -0.25 }), head, 0.17),
    pieceOf(
      blade(head, 0.25, 0.53, 50, { peak: 0.45, shift: 0.25 }),
      head,
      0.39,
    ),
    pieceOf(
      blade(head, 0.47, 0.71, 44, { peak: 0.4, shift: -0.2 }),
      head,
      0.58,
    ),
    pieceOf(blade(head, 0.65, 1, 46, { peak: 0.3, shift: 0.2 }), head, 0.76),
    pieceOf(blade(shoulder, 0, 1, 44, { peak: 0.75 }), shoulder, 0.7),
  ];
  const claws = [
    claw(head, 0.12, 80, 30, { side: -1, sweep: -0.6 }),
    claw(head, 0.3, 120, 36, { side: -1, sweep: 0.5 }),
    claw(head, 0.4, 85, 30, { side: -1, sweep: 0.9 }),
    claw(head, 0.58, 70, 28, { side: -1, sweep: 0.8 }),
    claw(head, 0.88, 90, 30, { side: 1, sweep: 0.7 }),
    claw(shoulder, 0.5, 75, 28, { side: -1, sweep: 0.7 }),
  ].map(({ d, base }) => ({ d, origin: base }));
  return { blades, claws, eye: { d: EYE, origin: [300, 140] } };
}
