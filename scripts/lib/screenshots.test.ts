import { describe, expect, it } from "vitest";
import {
  buildMarkdown,
  normalizeRoute,
  routeSlug,
  screenshotFileName,
} from "./screenshots.mjs";

describe("routeSlug", () => {
  it("llama inicio a la raíz", () => {
    expect(routeSlug("/")).toBe("inicio");
  });

  it("une los segmentos con guiones y descarta query y hash", () => {
    expect(routeSlug("/logbook/roki-reveal")).toBe("logbook-roki-reveal");
    expect(routeSlug("/cine?sala=2#fila")).toBe("cine");
  });

  it("reemplaza lo que no sirve en un nombre de archivo", () => {
    expect(routeSlug("/(labs)/Cine")).toBe("-labs--cine");
  });
});

describe("screenshotFileName", () => {
  it("lleva el momento, el viewport y la ruta", () => {
    expect(screenshotFileName("antes", "mobile", "/cine")).toBe(
      "antes-mobile-cine.png",
    );
  });
});

describe("normalizeRoute", () => {
  it("agrega la barra inicial si falta", () => {
    expect(normalizeRoute("cine")).toBe("/cine");
    expect(normalizeRoute("/cine")).toBe("/cine");
  });
});

describe("buildMarkdown", () => {
  const imageUrl = (file: string) => `https://img/${file}`;

  it("arma antes y después en columnas, escritorio y móvil en filas", () => {
    const markdown = buildMarkdown({
      routes: ["/cine"],
      hasBefore: true,
      imageUrl,
    });
    expect(markdown).toContain("#### `/cine`");
    expect(markdown).toContain("| | Antes | Después |");
    expect(markdown).toContain('src="https://img/antes-desktop-cine.png"');
    expect(markdown).toContain('src="https://img/despues-mobile-cine.png"');
  });

  it("sin captura de antes, deja una sola columna", () => {
    const markdown = buildMarkdown({
      routes: ["/"],
      hasBefore: false,
      imageUrl,
    });
    expect(markdown).toContain("| | Captura |");
    expect(markdown).not.toContain("antes-");
  });

  it("separa cada ruta en su propia tabla", () => {
    const markdown = buildMarkdown({
      routes: ["/", "/cine"],
      hasBefore: false,
      imageUrl,
    });
    expect(markdown.match(/^#### /gm)).toHaveLength(2);
  });
});
