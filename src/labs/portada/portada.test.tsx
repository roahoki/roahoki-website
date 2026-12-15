import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockElapsed, mockMotion } from "@/test/motion";
import { links } from "./content";
import { DIGIT_PATHS } from "./digits";
import { YEAR_2026 } from "./hand/year-2026";
import { Portada } from "./portada";
import { RokiMorph } from "./roki-morph";
import { TracePad } from "./trace-pad";

function visibleShots(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll(".portada-shot[data-visible] img"),
    // next/image lo sirve por `/_next/image?url=…`.
    (img) => decodeURIComponent(img.getAttribute("src") ?? ""),
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Portada", () => {
  it("renderiza el título, roki con el año y todos los links", () => {
    mockMotion(false);
    render(<Portada center={<RokiMorph year={2026} />} />);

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

  it("con mouse, apuntar a un link muestra su captura y salir la quita", () => {
    mockMotion(false);
    const { container } = render(
      <Portada center={<RokiMorph year={2026} />} />,
    );
    const first = links.find((link) => link.shot);
    if (!first?.shot) throw new Error("ningún link tiene captura");
    const anchor = screen.getByRole("link", { name: first.label });

    expect(visibleShots(container)).toEqual([]);
    fireEvent.pointerEnter(anchor, { pointerType: "mouse" });
    const shown = visibleShots(container);
    expect(shown).toHaveLength(1);
    expect(shown[0]).toContain(first.shot.src);
    fireEvent.pointerLeave(anchor, { pointerType: "mouse" });
    expect(visibleShots(container)).toEqual([]);
  });

  it("con el dedo no adelanta nada: el toque entra directo", () => {
    mockMotion(false);
    const { container } = render(
      <Portada center={<RokiMorph year={2026} />} />,
    );
    const first = links.find((link) => link.shot);
    if (!first) throw new Error("ningún link tiene captura");
    const anchor = screen.getByRole("link", { name: first.label });

    fireEvent.pointerEnter(anchor, { pointerType: "touch" });
    expect(visibleShots(container)).toEqual([]);
    // El click no se cancela: el navegador sigue el link.
    expect(fireEvent.click(anchor)).toBe(true);
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    mockElapsed(500);
    expect(() =>
      render(<Portada center={<RokiMorph year={2026} />} />),
    ).not.toThrow();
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

describe("RokiMorph", () => {
  it("usa el año escrito a pulso si existe, y si no, los dígitos dibujados", () => {
    mockMotion(false);
    const { container, rerender } = render(<RokiMorph year={2026} />);
    const digits = () => container.querySelectorAll("[data-part=digit]");
    expect(digits()).toHaveLength(YEAR_2026.strokes.length);
    expect(digits()[0].getAttribute("d")).toBe(YEAR_2026.strokes[0].d);

    rerender(<RokiMorph year={2031} />);
    expect(digits()).toHaveLength(4);
    expect(digits()[0].getAttribute("d")).toBe(DIGIT_PATHS["2"]);
  });
});
