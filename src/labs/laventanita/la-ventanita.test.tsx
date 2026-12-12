import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { flavors, stores } from "./content";
import { LaVentanita } from "./la-ventanita";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("LaVentanita", () => {
  it("renderiza la portada, los sabores y los dos locales", () => {
    mockMotion(false);
    render(<LaVentanita />);

    expect(
      screen.getByRole("heading", { level: 1, name: "LaVentanita" }),
    ).toBeInTheDocument();
    for (const flavor of flavors) {
      expect(
        screen.getAllByText(flavor.name, { exact: false }).length,
      ).toBeGreaterThan(0);
    }
    for (const store of stores) {
      expect(
        screen.getByRole("heading", { level: 3, name: store.name }),
      ).toBeInTheDocument();
    }
  });

  it("cada local lleva a Google Maps con su dirección", () => {
    mockMotion(false);
    render(<LaVentanita />);

    const links = screen.getAllByRole("link", { name: "cómo llegar" });
    expect(links).toHaveLength(stores.length);
    expect(links[0].getAttribute("href")).toContain(
      encodeURIComponent("Av. Italia 1484"),
    );
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    expect(() => render(<LaVentanita />)).not.toThrow();
  });
});
