/**
 * La etiqueta del detector: un bloque de tinta con el texto en papel, pegado
 * a la esquina de una caja. Mono, así el ancho sale de contar letras.
 */

/** Ancho de un carácter de la mono, en proporción a su tamaño. */
const CHAR_WIDTH = 0.6;

export function Tag({ ref }: { ref?: React.Ref<SVGGElement> }) {
  return (
    <g ref={ref} className="pv-tag">
      <rect />
      <text />
    </g>
  );
}

/**
 * Escribe la etiqueta y la apoya encima de (x, y), como en un detector. Con
 * `align: "end"`, (x, y) es su esquina derecha. `size` va en las unidades del
 * SVG que la contiene: quien la llama lo convierte desde px para que la
 * etiqueta se lea igual a cualquier escala.
 */
export function placeTag(
  g: SVGGElement | null,
  text: string,
  x: number,
  y: number,
  size: number,
  align: "start" | "end" = "start",
) {
  const rect = g?.querySelector("rect");
  const label = g?.querySelector("text");
  if (!g || !rect || !label) return;
  const width = text.length * size * CHAR_WIDTH + size * 0.9;
  const height = size * 1.6;
  if (label.textContent !== text) label.textContent = text;
  rect.setAttribute("width", width.toFixed(1));
  rect.setAttribute("height", height.toFixed(1));
  label.setAttribute("x", (size * 0.45).toFixed(1));
  label.setAttribute("y", (size * 1.15).toFixed(1));
  label.setAttribute("font-size", size.toFixed(2));
  const left = align === "end" ? x - width : x;
  g.setAttribute(
    "transform",
    `translate(${left.toFixed(1)} ${(y - height).toFixed(1)})`,
  );
}

/** Cuántas unidades del SVG mide un px de pantalla. */
export function unitsPerPx(svg: SVGSVGElement | null): number {
  const matrix = svg?.getScreenCTM();
  return matrix && matrix.a > 0 ? 1 / matrix.a : 1;
}
