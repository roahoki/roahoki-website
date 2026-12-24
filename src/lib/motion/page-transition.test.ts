import { afterEach, describe, expect, it, vi } from "vitest";
import { pageTransitionDelay } from "./page-transition";

afterEach(() => {
  vi.restoreAllMocks();
});

function mockMatches(matches: () => boolean) {
  vi.spyOn(document.documentElement, "matches").mockImplementation(matches);
}

describe("pageTransitionDelay", () => {
  it("espera a que termine la transición en curso", () => {
    mockMatches(() => true);
    expect(pageTransitionDelay()).toBeGreaterThan(0);
  });

  it("no espera nada si se llegó cargando la página", () => {
    mockMatches(() => false);
    expect(pageTransitionDelay()).toBe(0);
  });

  it("no espera ni falla en un navegador que no conoce el selector", () => {
    mockMatches(() => {
      throw new SyntaxError("selector inválido");
    });
    expect(pageTransitionDelay()).toBe(0);
  });
});
