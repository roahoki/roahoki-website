import { describe, expect, it } from "vitest";
import {
  boxPath,
  crossPath,
  formatConfidence,
  handBoxPath,
  inflate,
  jitter,
  machineBoxPath,
  seeded,
} from "./detection";

const BOX = { x: 10, y: 20, w: 100, h: 50 };

describe("detection", () => {
  it("la misma semilla da el mismo temblor", () => {
    const a = seeded(42);
    const b = seeded(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("jitter con cero no mueve la caja", () => {
    expect(jitter(BOX, 0, seeded(1))).toEqual(BOX);
  });

  it("inflate agranda la caja hacia cada lado", () => {
    expect(inflate(BOX, 5)).toEqual({ x: 5, y: 15, w: 110, h: 60 });
  });

  it("la caja de máquina es el rectángulo exacto", () => {
    expect(machineBoxPath(BOX)).toBe("M10 20H110V70H10Z");
    expect(boxPath(BOX, "machine", 3)).toBe(machineBoxPath(BOX));
  });

  it("la caja a mano son cuatro trazos y cambia con la semilla", () => {
    const d = handBoxPath(BOX, 7);
    expect(d.match(/M/g)).toHaveLength(4);
    expect(handBoxPath(BOX, 7)).toBe(d);
    expect(handBoxPath(BOX, 8)).not.toBe(d);
  });

  it("la cruz es dos trazos centrados en el punto", () => {
    expect(crossPath(50, 50, 10)).toBe("M45 50H55M50 45V55");
  });

  it("la confianza va con dos decimales y nunca llega a 0 ni a 1", () => {
    expect(formatConfidence(0.934)).toBe("0.93");
    expect(formatConfidence(1.2)).toBe("0.99");
    expect(formatConfidence(-1)).toBe("0.01");
  });
});
