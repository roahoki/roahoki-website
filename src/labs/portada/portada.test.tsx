import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockElapsed, mockMotion } from "@/test/motion";
import { links } from "./content";
import { DIGIT_PATHS } from "./digits";
import { YEAR_2026 } from "./hand/year-2026";
import { NeoTribalRoki } from "./neotribal-roki";
import { Portada } from "./portada";
import { RokiMorph } from "./roki-morph";
import { TracePad } from "./trace-pad";
import { tribalRoki } from "./tribal";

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

  it("apuntar a un link muestra su foto y salir vuelve a la de reposo", () => {
    mockMotion(false);
    const { container } = render(
      <Portada center={<RokiMorph year={2026} />} />,
    );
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

describe("NeoTribalRoki", () => {
  it("arma hojas, garras y el ojo, y cambia de acabado", () => {
    // Sin movimiento: jsdom no implementa las transformaciones de SVG con que
    // GSAP gira cada pieza desde donde nace. La animación se revisa en el
    // navegador.
    mockMotion(false);
    const roki = tribalRoki();
    const { container } = render(<NeoTribalRoki roki={roki} />);

    expect(container.querySelectorAll("[data-part=blade]")).toHaveLength(
      roki.blades.length,
    );
    expect(container.querySelectorAll("[data-part=claw]")).toHaveLength(
      roki.claws.length,
    );
    const figure = container.querySelector("[data-finish]");
    expect(figure).toHaveAttribute("data-finish", "cromo");
    fireEvent.click(screen.getByRole("button", { name: "blanco" }));
    expect(figure).toHaveAttribute("data-finish", "blanco");
  });
});
