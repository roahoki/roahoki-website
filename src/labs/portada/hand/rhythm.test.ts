import { describe, expect, it } from "vitest";
import { rhythmEase } from "./rhythm";

describe("rhythmEase", () => {
  it("interpola el avance del trazo según el tiempo de la mano", () => {
    const ease = rhythmEase([
      [0, 0],
      [0.5, 0.8],
      [1, 1],
    ]);
    expect(ease(0)).toBe(0);
    expect(ease(0.25)).toBeCloseTo(0.4);
    expect(ease(0.75)).toBeCloseTo(0.9);
    expect(ease(1)).toBe(1);
  });
});
