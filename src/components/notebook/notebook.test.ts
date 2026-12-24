import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("html lleva el mismo papel que la página, para que el rebote no se vea blanco", () => {
  const css = readFileSync("src/components/notebook/notebook.css", "utf8");
  const paper = css.match(/--p-paper:\s*(#\w+)/)?.[1];
  const root = css.match(
    /html:has\(\.notebook\)\s*{\s*background-color:\s*(#\w+)/,
  )?.[1];

  expect(paper).toBeDefined();
  expect(root).toBe(paper);
});
