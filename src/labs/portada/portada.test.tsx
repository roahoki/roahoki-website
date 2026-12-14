import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockElapsed, mockMotion } from "@/test/motion";
import { links } from "./content";
import { Portada } from "./portada";
import { TracePad } from "./trace-pad";

function visibleShot(container: HTMLElement) {
  const shots = container.querySelectorAll(".portada-shot[data-visible]");
  expect(shots).toHaveLength(1);
  return shots[0].querySelector("img")?.getAttribute("src");
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Portada", () => {
  it("renderiza el título, roki con el año y todos los links", () => {
    mockMotion(false);
    render(<Portada year={2026} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "roahoki" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "roki, 2026" })).toBeInTheDocument();
    for (const link of links) {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute(
        "href",
        link.href,
      );
    }
  });

  it("apuntar a un link muestra su foto y salir vuelve a la de reposo", () => {
    mockMotion(false);
    const { container } = render(<Portada year={2026} />);
    const [first] = links;
    const anchor = screen.getByRole("link", { name: first.label });

    expect(visibleShot(container)).toContain("reposo");
    fireEvent.focus(anchor);
    expect(visibleShot(container)).toBe(first.shot.desktop);
    fireEvent.blur(anchor);
    expect(visibleShot(container)).toContain("reposo");
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    mockElapsed(500);
    expect(() => render(<Portada year={2026} />)).not.toThrow();
  });
});

describe("TracePad", () => {
  it("renderiza el papel con las dos pestañas y sin nada que copiar", () => {
    mockMotion(false);
    render(<TracePad />);

    expect(screen.getByRole("tab", { name: "R" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.click(screen.getByRole("tab", { name: "2026" }));
    expect(screen.getByRole("tab", { name: "2026" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("button", { name: "copiar" })).toBeDisabled();
  });
});
