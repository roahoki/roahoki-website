import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { BrokenRoom } from "./broken-room";
import { album, tracks } from "./content";
import { breakGlass } from "./cracks";
import { coverCrop, parseFocus } from "./photo-plane";

beforeEach(() => {
  // jsdom no reproduce audio.
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  // jsdom no tiene WebGL: la sala cae a las imágenes, como en un navegador
  // sin soporte.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const nextButton = () =>
  screen.getByRole("button", { name: "Historia siguiente" });

describe("BrokenRoom", () => {
  it("empieza en la entrada", () => {
    mockMotion(false);
    render(<BrokenRoom />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Soy un fatalista/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("toca para entrar")).toBeInTheDocument();
  });

  it("recorre los ocho temas, agrietando la sala, hasta el cierre", () => {
    mockMotion(false);
    const { container } = render(<BrokenRoom />);

    for (const track of tracks) {
      fireEvent.click(nextButton());
      expect(
        screen.getByRole("heading", { level: 2, name: track.title }),
      ).toBeInTheDocument();
    }
    fireEvent.click(nextButton());

    const room = container.querySelector(".suf-room");
    expect(room).toHaveAttribute("data-cracks", String(tracks.length + 1));
    expect(
      screen.getByRole("link", { name: "escucha el disco completo" }),
    ).toHaveAttribute("href", album.listenUrl);

    fireEvent.click(screen.getByRole("button", { name: "volver a entrar" }));
    expect(screen.getByText("toca para entrar")).toBeInTheDocument();
    expect(room).toHaveAttribute("data-cracks", "0");
  });

  it("cada tema suena con su fragmento, y sin fragmento sigue el anterior", () => {
    mockMotion(false);
    const { container } = render(<BrokenRoom />);
    const audio = container.querySelector("audio");
    const playing = () => audio?.getAttribute("src");

    const lastWithFragment = tracks.reduce<string | undefined>(
      (current, track, i) => {
        fireEvent.click(nextButton());
        const expected = track.fragment?.src ?? current;
        expect(playing(), `historia ${i + 1}`).toBe(expected);
        return expected;
      },
      undefined,
    );
    expect(lastWithFragment).toBeDefined();
  });

  it("también se renderiza y avanza con movimiento", () => {
    mockMotion(true);
    render(<BrokenRoom />);
    expect(() => fireEvent.click(nextButton())).not.toThrow();
  });
});

describe("breakGlass", () => {
  let seed = 1;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const crack = breakGlass(100, 200, 300, random);
  const rays = crack.edges.filter(
    (edge) => edge.points[0][0] === 100 && edge.points[0][1] === 200,
  );

  it("quiebra el vidrio en rayos que salen del golpe", () => {
    expect(rays.length).toBeGreaterThanOrEqual(7);
  });

  it("deja pedazos entre rayos y anillos, cuatro anillos por rayo", () => {
    expect(crack.shards).toHaveLength(rays.length * 4);
    const touchingImpact = crack.shards.filter((shard) =>
      shard.points.some(([x, y]) => x === 100 && y === 200),
    );
    expect(touchingImpact).toHaveLength(rays.length);
  });

  it("corre más los pedazos de cerca del golpe", () => {
    const shift = (from: number, to: number) => {
      const shards = crack.shards.slice(from, to);
      return (
        shards.reduce((sum, s) => sum + Math.hypot(s.dx, s.dy), 0) /
        shards.length
      );
    };
    const n = rays.length;
    expect(shift(0, n)).toBeGreaterThan(shift(3 * n, 4 * n));
  });
});

describe("coverCrop", () => {
  it("en celular recorta los lados según el foco", () => {
    const { scale, offset } = coverCrop(0.5, parseFocus("40% 25%"));
    expect(scale).toEqual([0.5, 1]);
    expect(offset[0]).toBeCloseTo(0.2);
    expect(offset[1]).toBe(0);
  });

  it("en escritorio recorta arriba y abajo según el foco", () => {
    const { scale, offset } = coverCrop(2, parseFocus("40% 25%"));
    expect(scale).toEqual([1, 0.5]);
    expect(offset[0]).toBe(0);
    expect(offset[1]).toBeCloseTo(0.125);
  });
});
