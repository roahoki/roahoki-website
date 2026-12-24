import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { HomeSections } from "./sections";

beforeEach(() => {
  // jsdom no trae getBBox ni ResizeObserver: la lectura mide las letras y la
  // ficha vuelve a ubicar sus etiquetas al cambiar de tamaño.
  Object.defineProperty(SVGElement.prototype, "getBBox", {
    configurable: true,
    value: () => ({ x: 0, y: 0, width: 10, height: 10 }),
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("HomeSections", () => {
  it("renderiza la ficha de Joaquín y cierra con la lectura de su letra", () => {
    mockMotion(false);
    const { container } = render(<HomeSections />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Detrás de roki" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/me gusta crear software/)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Hoy trabajo en Buk, antes estuve en Atipicus y estudié en la PUC.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Joaquín con polera negra/ }),
    ).toBeInTheDocument();
    // La máquina etiqueta la foto aunque no haya movimiento.
    expect(container.querySelector(".pv-profile-cv text")?.textContent).toMatch(
      /^persona · 0\.\d\d$/,
    );
    expect(
      screen.getByRole("img", { name: "roahoki, escrito a mano" }),
    ).toBeInTheDocument();
    expect(screen.getByText("esperado")).toBeInTheDocument();
  });
});
