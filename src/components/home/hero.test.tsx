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
  it("muestra el logo, roki con la capa de visión y las tres puertas", () => {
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
      ["Experimentos", "/soy-un-fatalista"],
      ["Logbook", "/logbook"],
      ["Sobre mí", "#sobre-mi"],
    ]);
  });
});
