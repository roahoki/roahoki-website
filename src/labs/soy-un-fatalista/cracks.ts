// Geometría de una grieta de vidrio: rayos casi rectos que salen del punto
// del golpe, alguna rama corta y un anillo que los une cerca del centro. Es una
// función pura (el azar entra por parámetro) para poder probarla.

type Point = [number, number];

const round = (n: number) => Math.round(n * 10) / 10;

function toPath(points: Point[]) {
  return points
    .map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`)
    .join("");
}

/**
 * Devuelve los `d` de los trazos de una grieta centrada en (x, y).
 *
 * `size` es el largo máximo de un rayo, en píxeles. `random` devuelve números
 * entre 0 y 1, como `Math.random`.
 */
export function crackPaths(
  x: number,
  y: number,
  size: number,
  random: () => number = Math.random,
): string[] {
  const paths: string[] = [];
  const rays: Point[][] = [];
  const rayCount = 6 + Math.floor(random() * 5);
  const steps = 5;

  for (let i = 0; i < rayCount; i++) {
    let angle = (i / rayCount) * Math.PI * 2 + (random() - 0.5) * 0.5;
    const length = size * (0.3 + random() * 0.7);
    const points: Point[] = [[x, y]];
    for (let s = 1; s <= steps; s++) {
      // El vidrio se quiebra casi recto, con quiebres chicos.
      angle += (random() - 0.5) * 0.18;
      const [px, py] = points[s - 1];
      const step = (length / steps) * (0.6 + random() * 0.8);
      points.push([px + Math.cos(angle) * step, py + Math.sin(angle) * step]);
    }
    rays.push(points);
    paths.push(toPath(points));

    // Una rama corta desde algún punto del rayo.
    if (random() < 0.35) {
      const from = points[1 + Math.floor(random() * (steps - 2))];
      const side = random() < 0.5 ? -1 : 1;
      const branchAngle = angle + side * (0.4 + random() * 0.5);
      const branchLength = length * (0.15 + random() * 0.2);
      const mid: Point = [
        from[0] + Math.cos(branchAngle) * branchLength * 0.5,
        from[1] + Math.sin(branchAngle) * branchLength * 0.5,
      ];
      const end: Point = [
        mid[0] + Math.cos(branchAngle + (random() - 0.5)) * branchLength * 0.5,
        mid[1] + Math.sin(branchAngle + (random() - 0.5)) * branchLength * 0.5,
      ];
      paths.push(toPath([from, mid, end]));
    }
  }

  // Un anillo cerca del golpe: une cada rayo con el siguiente, con un quiebre
  // al medio. Algunos tramos faltan, como en un vidrio de verdad.
  for (let i = 0; i < rays.length; i++) {
    if (random() < 0.45) continue;
    const a = rays[i][1];
    const b = rays[(i + 1) % rays.length][1];
    const mid: Point = [
      (a[0] + b[0]) / 2 + (random() - 0.5) * size * 0.02,
      (a[1] + b[1]) / 2 + (random() - 0.5) * size * 0.02,
    ];
    paths.push(toPath([a, mid, b]));
  }

  return paths;
}
