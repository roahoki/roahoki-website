import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { stores } from "./content";
import { LaVentanita } from "./la-ventanita";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("LaVentanita", () => {
  it("muestra las dos ventanas con su estado según la hora en Santiago", () => {
    mockMotion(false);
    // Miércoles 16 de diciembre de 2026, 13:00 en Santiago: Holley abierto,
    // Barrio Italia todavía no.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-16T16:00:00Z"));
    render(<LaVentanita />);

    expect(
      screen.getByRole("heading", { level: 1, name: "LaVentanita" }),
    ).toBeInTheDocument();
    expect(screen.getByText("abierta hasta las 21:00")).toBeInTheDocument();
    expect(screen.getByText("abre hoy a las 14:00")).toBeInTheDocument();
  });

  it("al asomarse a una ventana se ven los sabores de ese local", () => {
    mockMotion(false);
    render(<LaVentanita />);

    const [barrioItalia] = stores;
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /barrio italia/ }));
    });

    const dialog = screen.getByRole("dialog", { name: /barrio italia/ });
    expect(dialog).toBeInTheDocument();
    for (const flavor of barrioItalia.flavors) {
      expect(screen.getByText(flavor.name)).toBeInTheDocument();
    }
    expect(
      screen.getByRole("link", { name: "cómo llegar" }).getAttribute("href"),
    ).toContain(encodeURIComponent("Av. Italia 1484"));
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    expect(() => render(<LaVentanita />)).not.toThrow();
  });
});
