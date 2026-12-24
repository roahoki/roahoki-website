import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { PhotoVision } from "./photo-vision";

type Seen = Pick<IntersectionObserverEntry, "isIntersecting">;
let observers: { notify: (entries: Seen[]) => void; disconnect: () => void }[];

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      disconnect = vi.fn();
      observe = () => {};
      constructor(notify: (entries: Seen[]) => void) {
        observers.push({ notify, disconnect: this.disconnect });
      }
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = () => {};
      disconnect = () => {};
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const vision = (
  <div>
    <PhotoVision label="logo" seed={10} />
  </div>
);

describe("PhotoVision", () => {
  it("es un adorno: los lectores de pantalla no la leen", () => {
    mockMotion(false);
    const { container } = render(vision);

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("toma la última noticia si llegan varias juntas", () => {
    mockMotion(false);
    render(vision);

    act(() =>
      observers[0].notify([
        { isIntersecting: false },
        { isIntersecting: true },
      ]),
    );

    // Dejó de esperar: ya la vio entrar en pantalla.
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
