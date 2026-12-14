import { describe, expect, it } from "vitest";
import {
  serializeTrace,
  strokesUntil,
  strokeToPath,
  type TraceStroke,
  traceDuration,
} from "./trace";

const stroke: TraceStroke = [
  [10.04, 20.06, 0, 0.5],
  [30, 40, 16.4, 0.512],
  [50, 20, 33, 0.5],
];

describe("trace", () => {
  it("serializa redondeado y con lo necesario para rehacer el gesto", () => {
    const data = JSON.parse(
      serializeTrace({
        kind: "year",
        box: { width: 400, height: 160 },
        pointer: "touch",
        strokes: [stroke],
      }),
    );
    expect(data).toMatchObject({
      roahoki: "trazo",
      kind: "year",
      pointer: "touch",
      box: { width: 400, height: 160 },
    });
    expect(data.strokes[0][1]).toEqual([30, 40, 16, 0.51]);
  });

  it("convierte un trazo en un path suavizado", () => {
    expect(strokeToPath(stroke)).toBe("M10 20.1Q30 40 40 30L50 20");
    expect(strokeToPath([stroke[0]])).toBe("M10 20.1l0 0");
    expect(strokeToPath([])).toBe("");
  });

  it("recorta los trazos al instante pedido y mide la duración", () => {
    const second: TraceStroke = [[0, 0, 500, 0.5]];
    expect(strokesUntil([stroke, second], 20)).toEqual([stroke.slice(0, 2)]);
    expect(traceDuration([stroke, second])).toBe(500);
  });
});
