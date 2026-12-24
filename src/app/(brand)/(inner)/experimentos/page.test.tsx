import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { EXPERIMENTS } from "@/lib/experiments";
import ExperimentsPage from "./page";

it("muestra todas las piezas y no se enlaza a sí misma en el header", () => {
  render(<ExperimentsPage />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Experimentos" }),
  ).toBeInTheDocument();
  for (const { title } of EXPERIMENTS) {
    expect(
      screen.getByRole("heading", { level: 2, name: title }),
    ).toBeInTheDocument();
  }
  const nav = screen.getByRole("navigation", { name: "Secciones" });
  expect(
    within(nav).queryByRole("link", { name: "Experimentos" }),
  ).not.toBeInTheDocument();
});
