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
    detections: [],
    ...overrides,
  };
}

describe("ExperimentList", () => {
  it("destaca solo la primera", () => {
    const { container } = render(
      <ExperimentList experiments={[piece("a"), piece("b")]} />,
    );

    const featured = container.querySelectorAll(".ex-featured");
    expect(featured).toHaveLength(1);
    expect(featured[0]).toHaveTextContent("Pieza a");
  });

  it("numera desde la más vieja, para que sumar una no mueva las otras", () => {
    render(<ExperimentList experiments={[piece("b"), piece("a")]} />);

    const [newest, oldest] = screen.getAllByRole("listitem");
    expect(newest).toHaveTextContent("pieza 02");
    expect(oldest).toHaveTextContent("pieza 01");
  });

  it("una pieza en obra no lleva link y lo dice", () => {
    render(<ExperimentList experiments={[piece("a")]} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("2026 · en obra")).toBeInTheDocument();
  });

  it("una pieza terminada enlaza a su página, sin aviso", () => {
    render(<ExperimentList experiments={[piece("a", { href: "/a" })]} />);

    expect(screen.getByRole("link", { name: "Pieza a" })).toHaveAttribute(
      "href",
      "/a",
    );
    expect(screen.queryByText(/en obra/)).not.toBeInTheDocument();
  });
});
