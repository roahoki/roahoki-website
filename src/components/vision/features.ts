/**
 * Los puntos que la máquina "mira" en una foto. No son decoración: es el
 * detector de esquinas de Harris, el mismo que se usa para seguir objetos en un
 * video. Todo puro, sobre los grises de una versión chica de la foto.
 */
export type Point = { x: number; y: number };

/** Los grises (0 a 255) de unos píxeles RGBA. */
export function toGray(rgba: Uint8ClampedArray): Float32Array {
  const gray = new Float32Array(rgba.length / 4);
  for (let i = 0; i < gray.length; i++) {
    gray[i] =
      0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];
  }
  return gray;
}

/** Sensibilidad de Harris: el valor de siempre. */
const HARRIS_K = 0.05;
/** Lo que está pegado al borde no se mira: ahí el recorte inventa esquinas. */
const MARGIN = 0.08;

/**
 * Las `count` esquinas más fuertes, separadas entre sí al menos `gap` (parte del
 * ancho), en proporción a la imagen (0 a 1). Una foto lisa no tiene ninguna.
 */
export function findCorners(
  gray: Float32Array,
  width: number,
  height: number,
  { count, gap }: { count: number; gap: number },
): Point[] {
  const xx = new Float32Array(gray.length);
  const yy = new Float32Array(gray.length);
  const xy = new Float32Array(gray.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const dx = gray[i + 1] - gray[i - 1];
      const dy = gray[i + width] - gray[i - width];
      xx[i] = dx * dx;
      yy[i] = dy * dy;
      xy[i] = dx * dy;
    }
  }

  const found: (Point & { score: number })[] = [];
  const mx = Math.max(2, Math.round(width * MARGIN));
  const my = Math.max(2, Math.round(height * MARGIN));
  for (let y = my; y < height - my; y++) {
    for (let x = mx; x < width - mx; x++) {
      let a = 0;
      let b = 0;
      let c = 0;
      for (let v = -2; v <= 2; v++) {
        for (let u = -2; u <= 2; u++) {
          const i = (y + v) * width + x + u;
          a += xx[i];
          b += yy[i];
          c += xy[i];
        }
      }
      const score = a * b - c * c - HARRIS_K * (a + b) ** 2;
      if (score > 0) found.push({ x, y, score });
    }
  }
  found.sort((p, q) => q.score - p.score);

  const picked: Point[] = [];
  for (const { x, y } of found) {
    if (picked.length === count) break;
    const far = picked.every(
      (p) => Math.hypot(p.x - x, p.y - y) >= gap * width,
    );
    if (far) picked.push({ x, y });
  }
  return picked.map(({ x, y }) => ({ x: x / width, y: y / height }));
}

/** Une los puntos con el menor largo total, sin cruces (árbol de Prim). */
export function connect(points: Point[]): [number, number][] {
  const lines: [number, number][] = [];
  const pending = new Set(points.keys());
  pending.delete(0);
  const joined = points.length > 0 ? [0] : [];
  while (pending.size > 0) {
    let best: [number, number] = [0, 0];
    let shortest = Number.POSITIVE_INFINITY;
    for (const a of joined) {
      for (const b of pending) {
        const length = Math.hypot(
          points[a].x - points[b].x,
          points[a].y - points[b].y,
        );
        if (length < shortest) {
          shortest = length;
          best = [a, b];
        }
      }
    }
    lines.push(best);
    joined.push(best[1]);
    pending.delete(best[1]);
  }
  return lines;
}

type Size = { width: number; height: number };

/**
 * Dónde queda la foto entera dentro de un marco con `object-fit: cover`: lo que
 * se sale del marco es lo que se recorta. De la foto importa solo la proporción,
 * porque con `srcset` el tamaño que informa el navegador no es el del archivo.
 */
export function coverPlacement(photo: Size, frame: Size, position: Point) {
  const scale = Math.max(
    frame.width / photo.width,
    frame.height / photo.height,
  );
  const width = photo.width * scale;
  const height = photo.height * scale;
  return {
    x: (frame.width - width) * position.x,
    y: (frame.height - height) * position.y,
    width,
    height,
  };
}
