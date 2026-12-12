// Piezas puras del script de capturas: nombres de archivo y el markdown que se
// pega en la PR. Viven aparte para poder testearlas sin abrir un navegador.

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  mobile: {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
};

export const VIEWPORT_LABELS = { desktop: "Escritorio", mobile: "Móvil" };

// Ancho con que se muestra cada captura en la PR: el móvil más angosto, para
// que antes y después quepan lado a lado.
const DISPLAY_WIDTH = { desktop: 420, mobile: 200 };

/** "/" → "inicio"; "/logbook/roki-reveal" → "logbook-roki-reveal". */
export function routeSlug(route) {
  const slug = route
    .replace(/[?#].*$/, "")
    .split("/")
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  return slug || "inicio";
}

/** `when` es "antes" o "despues". */
export function screenshotFileName(when, viewport, route) {
  return `${when}-${viewport}-${routeSlug(route)}.png`;
}

export function normalizeRoute(route) {
  return route.startsWith("/") ? route : `/${route}`;
}

/**
 * El markdown de la PR: una tabla por ruta, con escritorio y móvil en filas y
 * antes/después en columnas. `imageUrl` arma la URL pública de un archivo.
 */
export function buildMarkdown({ routes, hasBefore, imageUrl }) {
  const columns = hasBefore ? ["antes", "despues"] : ["despues"];
  const headers = hasBefore ? ["Antes", "Después"] : ["Captura"];

  const sections = routes.map((route) => {
    const rows = Object.keys(VIEWPORTS).map((viewport) => {
      const cells = columns.map((when) => {
        const file = screenshotFileName(when, viewport, route);
        return `<img src="${imageUrl(file)}" width="${DISPLAY_WIDTH[viewport]}" alt="${VIEWPORT_LABELS[viewport]}, ${when === "antes" ? "antes" : "después"}: ${route}">`;
      });
      return `| ${VIEWPORT_LABELS[viewport]} | ${cells.join(" | ")} |`;
    });

    return [
      `#### \`${route}\``,
      "",
      `| | ${headers.join(" | ")} |`,
      `| --- | ${headers.map(() => "---").join(" | ")} |`,
      ...rows,
    ].join("\n");
  });

  return sections.join("\n\n");
}
