import { describe, expect, it } from "vitest";
import { stores } from "./content";
import {
  formatMinutes,
  groupWeek,
  lightAt,
  santiagoNow,
  statusLabel,
  storeStatus,
  toMinutes,
} from "./time";

const [barrioItalia, holley] = stores;

describe("storeStatus", () => {
  it("antes de abrir, abre hoy", () => {
    const status = storeStatus(barrioItalia, {
      day: 2,
      minutes: toMinutes("10:00"),
    });
    expect(statusLabel(status)).toBe("abre hoy a las 14:00");
  });

  it("abierta hasta la hora de cierre del día", () => {
    const status = storeStatus(barrioItalia, {
      day: 5,
      minutes: toMinutes("22:00"),
    });
    expect(statusLabel(status)).toBe("abierta hasta las 23:00");
  });

  it("después de cerrar, abre mañana con el horario de mañana", () => {
    const status = storeStatus(barrioItalia, {
      day: 6,
      minutes: toMinutes("23:00"),
    });
    expect(statusLabel(status)).toBe("abre mañana a las 13:00");
  });
});

describe("groupWeek", () => {
  it("junta los días seguidos con el mismo horario", () => {
    expect(groupWeek(barrioItalia.week)).toMatchObject([
      { days: "lunes a jueves", time: "14:00 a 21:00" },
      { days: "viernes", time: "14:00 a 23:00" },
      { days: "sábado", time: "13:00 a 23:00" },
      { days: "domingo", time: "13:00 a 21:00" },
    ]);
  });

  it("si toda la semana es igual, dice todos los días", () => {
    expect(groupWeek(holley.week)).toMatchObject([
      { days: "todos los días", time: "12:00 a 21:00" },
    ]);
  });
});

describe("hora", () => {
  it("la luz sigue al sol de verano", () => {
    expect(lightAt(toMinutes("09:00"))).toBe("morning");
    expect(lightAt(toMinutes("16:00"))).toBe("afternoon");
    expect(lightAt(toMinutes("20:00"))).toBe("dusk");
    expect(lightAt(toMinutes("23:00"))).toBe("night");
  });

  it("lee la hora en Santiago, no la del celular", () => {
    // 16 de diciembre de 2026, 19:30 UTC = 16:30 en Santiago (verano, UTC-3).
    expect(santiagoNow(new Date("2026-12-16T19:30:00Z"))).toEqual({
      day: 3,
      minutes: toMinutes("16:30"),
    });
    expect(formatMinutes(toMinutes("16:30"))).toBe("16:30");
  });
});
