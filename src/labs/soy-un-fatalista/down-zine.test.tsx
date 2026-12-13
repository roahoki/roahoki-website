import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { album, chorusStrips } from "./content";
import { DownZine } from "./down-zine";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DownZine", () => {
  it("renderiza el título, el coro y el play", () => {
    mockMotion(false);
    render(<DownZine />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Down" }),
    ).toBeInTheDocument();
    for (const strip of chorusStrips) {
      expect(screen.getByText(strip)).toBeInTheDocument();
    }
    expect(
      screen.getByRole("button", { name: "Escuchar 30 segundos de Down" }),
    ).toBeInTheDocument();
  });

  it("lleva al disco completo", () => {
    mockMotion(false);
    render(<DownZine />);

    expect(screen.getByRole("link", { name: "acá" })).toHaveAttribute(
      "href",
      album.listenUrl,
    );
  });

  it("también se renderiza con movimiento", () => {
    mockMotion(true);
    expect(() => render(<DownZine />)).not.toThrow();
  });
});
