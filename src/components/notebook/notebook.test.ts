import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { gridTail } from "./grid-phase";

it("la hoja sigue fuera de la página: html y sus franjas llevan la cuadrícula", () => {
  const css = readFileSync("src/components/notebook/notebook.css", "utf8");
  const paper = css.match(/--p-paper:\s*(#\w+)/)?.[1];

  expect(paper).toBeDefined();
  expect(
    css.match(/html:has\(\.notebook\) {\s*background-color:\s*(#\w+)/)?.[1],
  ).toBe(paper);
  expect(css).toMatch(
    /html:has\(\.notebook\)::before,\s*html:has\(\.notebook\)::after {[^}]*background: inherit/,
  );
});

it("completa la última celda de la página", () => {
  expect(gridTail(240)).toBe(0);
  expect(gridTail(250)).toBe(14);
});
