// Geometría de un golpe en un vidrio. Un impacto puntual quiebra el vidrio en
// rayos que salen del punto y anillos que los cruzan: entre unos y otros
// quedan los pedazos. Cada pedazo se corre e inclina un poco distinto (eso es
// lo que hace que la foto de atrás se vea quebrada) y refleja la luz a su
// manera. En el centro, el vidrio se pulveriza.
//
// Es una función pura (el azar entra por parámetro) para poder probarla.

export type Point = [number, number];

/** Una grieta: una línea quebrada, más gruesa en su inicio. */
export type Edge = {
  points: Point[];
  width: number;
  /** Cuánta luz agarra cada tramo, de 0 a 1. */
  light: number[];
};

/** Un pedazo de vidrio entre dos rayos y dos anillos. */
export type Shard = {
  points: Point[];
  /** Cuánto corre la imagen de atrás, en píxeles. */
  dx: number;
  dy: number;
  /** Inclinación: de -1 (oscurece) a 1 (aclara). */
  tilt: number;
  /** Brillo de su superficie (0: ninguno) y el ángulo de donde le llega. */
  sheen: number;
  angle: number;
};

export type Crack = {
  x: number;
  y: number;
  size: number;
  /** Radio de la zona pulverizada. */
  core: number;
  edges: Edge[];
  shards: Shard[];
  /** Destellos chicos sobre las grietas: [x, y, radio]. */
  glints: [number, number, number][];
  /** Astillas del centro: segmentos cortos [x1, y1, x2, y2]. */
  splinters: [number, number, number, number][];
};

const STEPS = 5;
// Qué anillos se dibujan y con qué probabilidad cada tramo: los de cerca del
// golpe casi siempre, los de lejos a veces.
const RING_CHANCE = [0, 0.95, 0.7, 0.45, 0.25];

export function breakGlass(
  x: number,
  y: number,
  size: number,
  random: () => number = Math.random,
): Crack {
  const rayCount = 7 + Math.floor(random() * 5);
  const rays: Point[][] = [];
  const edges: Edge[] = [];
  const glints: Crack["glints"] = [];
  const light = (n: number) =>
    Array.from({ length: n }, () => 0.3 + random() * 0.7);

  for (let i = 0; i < rayCount; i++) {
    let angle = (i / rayCount) * Math.PI * 2 + (random() - 0.5) * 0.45;
    const length = size * (0.45 + random() * 0.55);
    const points: Point[] = [[x, y]];
    for (let s = 1; s <= STEPS; s++) {
      // El vidrio se quiebra casi recto, con quiebres chicos.
      angle += (random() - 0.5) * 0.16;
      const [px, py] = points[s - 1];
      // Los tramos crecen hacia afuera: los anillos quedan más juntos cerca
      // del golpe.
      const step = (length / 15) * s * (0.75 + random() * 0.5);
      points.push([px + Math.cos(angle) * step, py + Math.sin(angle) * step]);
    }
    rays.push(points);
    edges.push({ points, width: 2.2, light: light(STEPS) });

    if (random() < 0.4) {
      const from = points[2 + Math.floor(random() * (STEPS - 2))];
      const side = random() < 0.5 ? -1 : 1;
      const branchAngle = angle + side * (0.35 + random() * 0.5);
      const branchLength = length * (0.12 + random() * 0.18);
      const end: Point = [
        from[0] + Math.cos(branchAngle) * branchLength,
        from[1] + Math.sin(branchAngle) * branchLength,
      ];
      edges.push({ points: [from, end], width: 0.9, light: light(1) });
    }

    for (let g = 0; g < 2; g++) {
      if (random() < 0.5) continue;
      const [gx, gy] = points[1 + Math.floor(random() * (STEPS - 1))];
      glints.push([gx, gy, 2 + random() * 5]);
    }
  }

  // El punto medio de cada tramo de anillo, con un quiebre: se usa para los
  // pedazos aunque el tramo no se dibuje (ahí el corte se ve solo por la
  // refracción, como una grieta fina).
  const mids: Point[][] = [];
  for (let ring = 1; ring < STEPS; ring++) {
    mids[ring] = [];
    for (let i = 0; i < rayCount; i++) {
      const a = rays[i][ring];
      const b = rays[(i + 1) % rayCount][ring];
      const jitter = size * 0.025;
      const mid: Point = [
        (a[0] + b[0]) / 2 + (random() - 0.5) * jitter,
        (a[1] + b[1]) / 2 + (random() - 0.5) * jitter,
      ];
      mids[ring][i] = mid;
      if (random() < RING_CHANCE[ring]) {
        edges.push({ points: [a, mid, b], width: 1.2, light: light(2) });
      }
    }
  }

  const shards: Shard[] = [];
  for (let ring = 0; ring < STEPS - 1; ring++) {
    for (let i = 0; i < rayCount; i++) {
      const next = (i + 1) % rayCount;
      const points: Point[] =
        ring === 0
          ? [[x, y], rays[i][1], mids[1][i], rays[next][1]]
          : [
              rays[i][ring],
              mids[ring][i],
              rays[next][ring],
              rays[next][ring + 1],
              mids[ring + 1][i],
              rays[i][ring + 1],
            ];
      // Los pedazos de cerca del golpe se corren más.
      const push = (4.5 - ring) * 1.8 * (0.5 + random());
      const direction = random() * Math.PI * 2;
      shards.push({
        points,
        dx: Math.cos(direction) * push,
        dy: Math.sin(direction) * push,
        tilt: random() * 2 - 1,
        sheen: random() < 0.6 ? 0.03 + random() * 0.09 : 0,
        angle: random() * Math.PI * 2,
      });
    }
  }

  const core = size * (0.025 + random() * 0.02);
  const splinters: Crack["splinters"] = [];
  for (let s = 0; s < 46; s++) {
    const r = core * 2.2 * Math.sqrt(random());
    const a = random() * Math.PI * 2;
    const sx = x + Math.cos(a) * r;
    const sy = y + Math.sin(a) * r;
    const b = random() * Math.PI * 2;
    const len = 2 + random() * 7;
    splinters.push([sx, sy, sx + Math.cos(b) * len, sy + Math.sin(b) * len]);
  }

  return { x, y, size, core, edges, shards, glints, splinters };
}
