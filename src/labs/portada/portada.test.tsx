import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { links } from "./content";
import { Portada } from "./portada";

function visibleShot(container: HTMLElement) {
  const shots = container.querySelectorAll(".portada-shot[data-visible]");
  expect(shots).toHaveLength(1);
  return shots[0].querySelector("img")?.getAttribute("src");
}

describe("Portada", () => {
  it("renderiza el logo, todos los links y el año", () => {
    render(<Portada year={2026} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "roahoki" }),
    ).toBeInTheDocument();
    for (const link of links) {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute(
        "href",
        link.href,
      );
    }
    expect(screen.getByText("© 2026")).toBeInTheDocument();
  });

  it("apuntar a un link muestra su foto y salir vuelve a la de reposo", () => {
    const { container } = render(<Portada year={2026} />);
    const [first] = links;
    const anchor = screen.getByRole("link", { name: first.label });

    expect(visibleShot(container)).toContain("reposo");
    fireEvent.focus(anchor);
    expect(visibleShot(container)).toBe(first.shot.desktop);
    fireEvent.blur(anchor);
    expect(visibleShot(container)).toContain("reposo");
  });
});
