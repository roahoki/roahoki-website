import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Experiment } from "@/lib/experiments";
import { ExperimentList } from "./experiment-list";

function piece(slug: string, overrides: Partial<Experiment> = {}): Experiment {
  return {
    slug,
    title: `Pieza ${slug}`,
    year: 2026,
    summary: "Una línea.",
    image: { src: `/${slug}.webp`, width: 3, height: 2, alt: `Foto ${slug}` },
    ...overrides,
  };
}

describe("ExperimentList", () => {
  it("destaca la primera y marca los lugares vacíos fuera del árbol accesible", () => {
    const { container } = render(<ExperimentList experiments={[piece("a")]} />);

    expect(container.querySelectorAll(".ex-featured")).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("02 · sin detectar")).toBeInTheDocument();
    expect(screen.getByText("03 · sin detectar")).toBeInTheDocument();
  });

  it("con tres piezas o más no quedan lugares vacíos", () => {
    render(
      <ExperimentList
        experiments={["a", "b", "c", "d"].map((s) => piece(s))}
      />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByText(/sin detectar/)).not.toBeInTheDocument();
  });

  it("una pieza en obra no lleva link y avisa", () => {
    render(<ExperimentList experiments={[piece("a")]} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("2026 · en obra")).toBeInTheDocument();
    expect(screen.getByText("trabajandoki para usted")).toBeInTheDocument();
  });

  it("una pieza terminada enlaza a su página, sin aviso", () => {
    render(<ExperimentList experiments={[piece("a", { href: "/a" })]} />);

    expect(screen.getByRole("link", { name: "Pieza a" })).toHaveAttribute(
      "href",
      "/a",
    );
    expect(screen.queryByText(/en obra|trabajandoki/)).not.toBeInTheDocument();
  });
});
