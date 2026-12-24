import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotebookHeader } from "./notebook-header";

const sections = () =>
  within(screen.getByRole("navigation", { name: "Secciones" }))
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

describe("NotebookHeader", () => {
  it("el logo es el link al inicio y se llama roahoki", () => {
    render(<NotebookHeader />);

    expect(screen.getByRole("link", { name: "roahoki" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("en una nota ofrece todas las secciones", () => {
    render(<NotebookHeader />);

    expect(sections()).toEqual([
      ["Experimentos", "/experimentos"],
      ["Logbook", "/logbook"],
      ["Sobre mí", "/#sobre-mi"],
    ]);
  });

  it("no repite la sección actual", () => {
    render(<NotebookHeader current="/logbook" />);

    expect(sections()).toEqual([
      ["Experimentos", "/experimentos"],
      ["Sobre mí", "/#sobre-mi"],
    ]);
  });
});
