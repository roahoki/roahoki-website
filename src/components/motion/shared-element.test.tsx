import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sectionWordName } from "@/lib/motion/shared-names";
import { SharedElement } from "./shared-element";

describe("SharedElement", () => {
  it("sin soporte de React muestra el contenido igual", () => {
    render(
      <SharedElement name="logo" kind="word">
        <span>roahoki</span>
      </SharedElement>,
    );

    expect(screen.getByText("roahoki")).toBeInTheDocument();
  });

  it("cada sección tiene un nombre válido para el CSS", () => {
    expect(sectionWordName("/logbook")).toBe("word-logbook");
    expect(sectionWordName("/experimentos")).toBe("word-experimentos");
  });

  it("las transiciones se apagan con movimiento reducido", () => {
    const css = readFileSync("src/components/motion/transitions.css", "utf8");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\)[\s\S]*::view-transition-group\(\*\)/,
    );
  });
});
