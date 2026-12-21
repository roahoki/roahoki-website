"use client";

import { useEffect, useRef } from "react";
import {
  MARK_PATHS,
  MARK_VIEWBOX,
  viewBoxAttr,
} from "@/components/brand/paths";

/** Centro del ojo, en las unidades del dibujo: de ahí sale la mirada. */
export const EYE_CENTER = { x: 303, y: 168 };

/** Largo del vector de la mirada, en unidades del dibujo. */
const RAY_LENGTH = 130;

// Puntos donde cambia de dirección el trazo de roki, sacados de sus paths.
// La capa de visión computacional los marca como si un modelo los detectara.
const LANDMARKS: [number, number][] = [
  [198.5, 0.5],
  [380.5, 208.9],
  [292.5, 331.9],
  [329.5, 331.9],
  [476, 519],
  [156.5, 360.3],
  [0.5, 207.6],
  [131.5, 350.8],
  [16.5, 539],
];

/** El contorno que une los puntos de arriba, de vecino a vecino. */
const MESH: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
  [5, 6],
  [6, 0],
  [5, 7],
  [7, 8],
];

/**
 * roki a escala de afiche, todo en el verde, con la capa de visión
 * computacional encima. El ojo va en su propio grupo
 * para que la mirada se pueda mover sin tocar la cabeza, y el parpadeo
 * escala solo el path del ojo.
 */
export function Roki() {
  const svg = useRef<SVGSVGElement>(null);

  // `--u`: cuántas unidades del dibujo mide un px. Sale del tamaño de
  // maqueta (no del transformado), así la entrada, que escala a roki, no lo
  // altera. Con esto la capa de visión mide lo mismo que en el resto.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const update = () => {
      const scale = Math.min(
        el.clientWidth / MARK_VIEWBOX.width,
        el.clientHeight / MARK_VIEWBOX.height,
      );
      if (scale > 0) el.style.setProperty("--u", String(1 / scale));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [head, shoulder, eye] = MARK_PATHS;
  return (
    <svg
      ref={svg}
      className="hero-roki"
      viewBox={viewBoxAttr(MARK_VIEWBOX)}
      overflow="visible"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={head} />
        <path d={shoulder} />
        <g data-part="gaze">
          <path data-part="eye" d={eye} />
        </g>
      </g>

      <g className="hero-cv">
        <rect
          className="hero-cv-box"
          x={-12}
          y={-12}
          width={406}
          height={386}
        />
        {/* La etiqueta va en la esquina derecha: la izquierda queda cortada. */}
        <g className="hero-cv-roki-tag" transform="translate(300 -34)">
          {/* El grupo de adentro es el que crece en el celular: el de afuera
                solo lo ubica. Crece desde su esquina derecha. */}
          <g className="hero-cv-tag" data-grow="end">
            <rect width={94} height={20} />
            <text x={6} y={14}>
              roki · 0.97
            </text>
          </g>
        </g>
        {MESH.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            className="hero-cv-mesh"
            x1={LANDMARKS[a][0]}
            y1={LANDMARKS[a][1]}
            x2={LANDMARKS[b][0]}
            y2={LANDMARKS[b][1]}
          />
        ))}
        {LANDMARKS.map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            className="hero-cv-point"
            cx={x}
            cy={y}
            // Respaldo: el CSS lo fija en 4 px de pantalla con `--u`.
            r={6}
          />
        ))}
        {/* La etiqueta de la mirada va quieta sobre el ojo: si girara con
              el vector, en el celular quedaría vertical. */}
        <g transform={`translate(${EYE_CENTER.x - 41} ${EYE_CENTER.y - 100})`}>
          <g className="hero-cv-tag" data-grow="start">
            <rect width={58} height={20} />
            <text x={6} y={14}>
              mirada
            </text>
          </g>
        </g>
        {/* El vector de la mirada: gira hacia donde mira roki. Es corto
              para que la flecha apunte al texto sin pisarlo, ahora que la
              capa parte prendida. */}
        <g data-part="gaze-ray">
          <line
            className="hero-cv-ray"
            x1={EYE_CENTER.x}
            y1={EYE_CENTER.y}
            x2={EYE_CENTER.x + RAY_LENGTH}
            y2={EYE_CENTER.y}
          />
          <path
            className="hero-cv-ray"
            d={`M${EYE_CENTER.x + RAY_LENGTH - 18} ${EYE_CENTER.y - 10}L${EYE_CENTER.x + RAY_LENGTH} ${EYE_CENTER.y}L${EYE_CENTER.x + RAY_LENGTH - 18} ${EYE_CENTER.y + 10}`}
          />
        </g>
      </g>
    </svg>
  );
}
