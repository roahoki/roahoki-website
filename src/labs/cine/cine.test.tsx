import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { screenings } from "./content";
import { Lobby } from "./lobby";
import { Projection, reelOf } from "./projection";
import { format } from "./timecode";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  vi.restoreAllMocks();
  push.mockReset();
});

const [first, second] = screenings;

describe("Lobby", () => {
  it("renderiza la cartelera con una entrada por función", () => {
    mockMotion(false);
    render(<Lobby screenings={screenings} />);
    for (const screening of screenings) {
      expect(
        screen.getByRole("link", { name: new RegExp(screening.title) }),
      ).toHaveAttribute("href", `/cine/${screening.slug}`);
    }
  });

  it("apuntar a una función la proyecta en la pantalla", () => {
    mockMotion(false);
    render(<Lobby screenings={screenings} />);
    fireEvent.focus(
      screen.getByRole("link", { name: new RegExp(first.title) }),
    );
    expect(screen.getByText(first.logline)).toBeInTheDocument();
  });
});

describe("Projection", () => {
  it("sin movimiento, arranca en el título y avanza con la flecha", () => {
    mockMotion(false);
    render(
      <Projection
        screening={first}
        next={{ slug: second.slug, title: second.title }}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: first.title }),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText(/escena 02/)).toBeInTheDocument();
  });

  it("también se renderiza con movimiento (con la cuenta regresiva)", () => {
    mockMotion(true);
    expect(() =>
      render(
        <Projection
          screening={first}
          next={{ slug: second.slug, title: second.title }}
        />,
      ),
    ).not.toThrow();
  });

  it("cada función termina en créditos y fin", () => {
    for (const screening of screenings) {
      const kinds = reelOf(screening).map((reel) => reel.kind);
      expect(kinds[0]).toBe("title");
      expect(kinds.slice(-2)).toEqual(["credits", "fin"]);
    }
  });
});

describe("format", () => {
  it("cuenta horas, minutos, segundos y cuadros a 24 por segundo", () => {
    expect(format(0)).toBe("00:00:00:00");
    expect(format(61_500)).toBe("00:01:01:12");
  });
});
