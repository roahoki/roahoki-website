import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { flavorPhotos, stamps, stores, vote } from "./content";
import { LaVentanita } from "./la-ventanita";

beforeEach(() => {
  // jsdom no trae IntersectionObserver; el video lo usa para correr solo cuando se ve.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("LaVentanita", () => {
  it("dice qué local está abierto según la hora en Santiago", () => {
    mockMotion(false);
    // Miércoles 16 de diciembre de 2026, 13:00 en Santiago: Holley abierto,
    // Barrio Italia todavía no.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-16T16:00:00Z"));
    render(<LaVentanita />);

    expect(
      screen.getByRole("heading", { level: 1, name: /every season is/ }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/abierta hasta las 21:00/).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(/cerrada abre hoy a las 14:00/),
    ).toBeInTheDocument();
  });

  it("cambiar de local cambia la lista de sabores", () => {
    mockMotion(false);
    render(<LaVentanita />);
    const [barrioItalia, holley] = stores;

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: holley.name }));
    });
    expect(screen.getByRole("tab", { name: holley.name })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("chocolate dubai")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: barrioItalia.name }));
    });
    expect(screen.queryByText("chocolate dubai")).not.toBeInTheDocument();
  });

  it("votar marca el sabor y lo recuerda", () => {
    mockMotion(false);
    render(<LaVentanita />);
    const [first] = vote.options;

    act(() => {
      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(`votar por ${first.name}`),
        }),
      );
    });
    expect(
      screen.getByText(
        `Votaste por ${first.name}. Puedes cambiarlo cuando quieras.`,
      ),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("laventanita:voto")).toBe(first.slug);
    // Al votar se suma el voto a los inventados y aparecen los resultados.
    const total = vote.options.reduce((sum, o) => sum + o.votes, 0) + 1;
    expect(
      screen.getByText(
        `${new Intl.NumberFormat("es-CL").format(total)} votos de ejemplo`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("va ganando")).toBeInTheDocument();
  });

  it("tocar un sabor con foto la abre", () => {
    mockMotion(false);
    render(<LaVentanita />);
    const photo = flavorPhotos.pistacella;

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "pistacella" }));
    });
    expect(screen.getByRole("dialog", { name: "pistacella" })).toBeVisible();
    expect(screen.getByAltText(photo.alt)).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "cerrar" }));
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("muestra los sabores que publicó la Javi", () => {
    mockMotion(false);
    window.localStorage.setItem(
      "laventanita:sabores",
      JSON.stringify({
        "barrio-italia": {
          names: ["chirimoya alegre", "pistacella"],
          at: "2026-12-17T18:42:00Z",
        },
      }),
    );
    render(<LaVentanita />);
    expect(screen.getByText(/2 sabores hoy/)).toBeInTheDocument();
    expect(screen.getByText("chirimoya alegre")).toBeInTheDocument();
    expect(screen.getByText("actualizado hoy a las 15:42")).toBeInTheDocument();
  });

  it("la tarjeta suma timbres hasta el helado gratis", () => {
    mockMotion(false);
    render(<LaVentanita />);
    const card = screen.getByRole("button", { name: /Tarjeta de timbres/ });

    for (let i = stamps.start; i < stamps.total; i++) {
      act(() => {
        fireEvent.click(card);
      });
    }
    expect(card).toHaveAccessibleName(/helado gratis/);
    expect(
      screen.getByRole("link", { name: /agrega la tarjeta/ }),
    ).toHaveAttribute("href", stamps.url);
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    expect(() => render(<LaVentanita />)).not.toThrow();
  });
});
