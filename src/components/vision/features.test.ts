import { describe, expect, it } from "vitest";
import { connect, coverCrop, findCorners, toGray } from "./features";

/** Una imagen negra con un cuadrado blanco. */
function square(size: number, from: number, to: number) {
  const gray = new Float32Array(size * size);
  for (let y = from; y < to; y++)
    for (let x = from; x < to; x++) gray[y * size + x] = 255;
  return gray;
}

describe("findCorners", () => {
  it("encuentra las cuatro esquinas de un cuadrado", () => {
    const points = findCorners(square(60, 20, 40), 60, 60, {
      count: 8,
      gap: 0.15,
    });

    expect(points).toHaveLength(4);
    for (const { x, y } of points) {
      expect(
        Math.min(Math.abs(x * 60 - 20), Math.abs(x * 60 - 40)),
      ).toBeLessThan(3);
      expect(
        Math.min(Math.abs(y * 60 - 20), Math.abs(y * 60 - 40)),
      ).toBeLessThan(3);
    }
  });

  it("en una foto lisa no inventa nada", () => {
    expect(
      findCorners(new Float32Array(3600).fill(120), 60, 60, {
        count: 8,
        gap: 0.1,
      }),
    ).toEqual([]);
  });

  it("no pasa de la cantidad pedida", () => {
    expect(
      findCorners(square(60, 20, 40), 60, 60, { count: 2, gap: 0.15 }),
    ).toHaveLength(2);
  });
});

describe("connect", () => {
  it("une todos los puntos con una línea menos que puntos", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0.1, y: 0 },
    ];
    expect(connect(points)).toEqual([
      [0, 2],
      [2, 1],
    ]);
    expect(connect([])).toEqual([]);
  });
});

it("toGray pesa los colores como el ojo", () => {
  const gray = toGray(
    new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]),
  );
  expect(gray[0]).toBeCloseTo(255);
  expect(gray[1]).toBe(0);
});

describe("coverCrop", () => {
  it("una foto con la proporción del marco se ve entera", () => {
    expect(
      coverCrop(
        { width: 800, height: 600 },
        { width: 400, height: 300 },
        { x: 0.5, y: 0.5 },
      ),
    ).toEqual({ x: 0, y: 0, width: 800, height: 600 });
  });

  it("una más alta se recorta arriba y abajo según dónde se apoya", () => {
    const photo = { width: 100, height: 400 };
    const frame = { width: 100, height: 200 };

    expect(coverCrop(photo, frame, { x: 0.5, y: 0.5 }).y).toBe(100);
    expect(coverCrop(photo, frame, { x: 0.5, y: 1 })).toEqual({
      x: 0,
      y: 200,
      width: 100,
      height: 200,
    });
  });
});
