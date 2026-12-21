import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { Hero } from "./hero";

beforeEach(() => {
  // jsdom no trae ResizeObserver: roki lo usa para medir su escala.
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

describe("Hero", () => {
  it("muestra el logo, roki con la capa de visión y el menú", () => {
    mockMotion(false);
    const { container } = render(<Hero />);

    expect(
      screen.getByRole("heading", { level: 1, name: "roahoki" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".hero-cv")).not.toBeNull();

    const nav = screen.getByRole("navigation", { name: "Secciones" });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => [
      a.textContent,
      a.getAttribute("href"),
    ]);
    expect(links).toEqual([
      ["Logbook", "/logbook"],
      ["Sobre mí", "#sobre-mi"],
    ]);
    // Experimentos todavía no tiene link: avisa que está en obra.
    expect(nav).toHaveTextContent(/Experimentos\s*trabajandoki para usted/);
  });

  it("deja hacer scroll con el dedo encima de roki", () => {
    // Un `touch-action: none` (resto de cuando roki se arrastraba) hace que el
    // navegador ignore el gesto: en el celular no se podía bajar desde el hero.
    const css = readFileSync("src/components/home/home.css", "utf8");
    expect(css).not.toMatch(/touch-action\s*:\s*none/);
  });
});
