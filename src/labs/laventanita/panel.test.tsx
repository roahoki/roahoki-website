import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stores } from "./content";
import { Panel } from "./panel";
import { readPublished } from "./today";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("Panel", () => {
  it("la Javi entra, marca los sabores de hoy y los publica", async () => {
    // jsdom no dibuja en canvas: la historia queda como "no se pudo".
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<Panel />);
    const [barrioItalia] = stores;

    expect(
      screen.getByRole("heading", { name: /hola, Javi/ }),
    ).toBeInTheDocument();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "entrar" }));
    });

    // Parte de los sabores de sus historias; se prende uno y se apaga otro.
    expect(screen.getByLabelText("franui")).toBeChecked();
    expect(screen.getByLabelText("chirimoya alegre")).not.toBeChecked();
    act(() => {
      fireEvent.click(screen.getByLabelText("chirimoya alegre"));
      fireEvent.click(screen.getByLabelText("franui"));
    });

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: `publicar ${barrioItalia.flavors.length} sabores en ${barrioItalia.name}`,
        }),
      );
    });

    const names = readPublished()[barrioItalia.slug].names;
    expect(names).toContain("chirimoya alegre");
    expect(names).not.toContain("franui");
    expect(names).toHaveLength(barrioItalia.flavors.length);
    expect(
      screen.getByRole("heading", { name: /la página ya está al día/ }),
    ).toBeInTheDocument();
  });
});
