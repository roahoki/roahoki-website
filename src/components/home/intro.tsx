import { MARK_PATHS, MARK_VIEWBOX } from "@/components/brand/paths";
import { LETTERS, PILE_PATHS, ROKI_IN_WORD, WORD_VIEWBOX } from "./handwriting";

/** Margen del barrido que destapa la palabra, para que no corte los bordes. */
export const WIPE_BLEED = 20;

const { ox, oy, s } = ROKI_IN_WORD;

/**
 * Pasa un path del dibujo de roki al espacio de la palabra. Sirve porque los
 * trazos de roki son todos absolutos (M, C, L) y vienen en pares x y.
 */
function toWord(d: string) {
  return d.replace(
    /(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g,
    (_, x, y) =>
      `${+(ox + Number(x) * s).toFixed(2)} ${+(oy + Number(y) * s).toFixed(2)}`,
  );
}

/** La cabeza sin el hombro derecho: la primera parte de su trazo, la curva. */
const HEAD_CURVE = MARK_PATHS[0].split("L")[0];

/**
 * La silueta de la cabeza, cerrada, en el espacio de la palabra: el destino del
 * morph. Cerrada porque la masa también lo es: así va de mancha a mancha y el
 * cambio a trazo es un fundido aparte.
 */
export const HEAD_SILHOUETTE_IN_WORD = toWord(`${HEAD_CURVE}Z`);

/** El trazo de roki en el espacio de la palabra (14 unidades del dibujo). */
export const ROKI_STROKE_IN_WORD = 14 * s;

const viewBox = `${WORD_VIEWBOX.x} ${WORD_VIEWBOX.y} ${WORD_VIEWBOX.width} ${WORD_VIEWBOX.height}`;

/**
 * La entrada: la palabra escrita a mano se amontona en el centro y del
 * montón sale roki. Solo se ve mientras corre la animación; sin JS o con
 * movimiento reducido queda escondida.
 */
export function HeroIntro() {
  const [head, shoulder, eye] = MARK_PATHS;
  const box = MARK_VIEWBOX;
  return (
    <svg
      className="hero-intro"
      viewBox={viewBox}
      overflow="visible"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="hero-intro-wipe">
          <rect
            data-part="wipe"
            x={-WIPE_BLEED}
            y={-400}
            width={WORD_VIEWBOX.width + WIPE_BLEED * 2}
            height={WORD_VIEWBOX.height + 800}
          />
        </clipPath>
        {/*
          Slime (gooey): se desenfoca la forma y se corta el borde difuso con
          un umbral alto. Lo que está cerca se pega como baba. El desenfoque
          lo mueve la entrada: en 0 no hace nada.
        */}
        <filter
          id="hero-intro-goo"
          x="-30%"
          y="-60%"
          width="160%"
          height="220%"
        >
          <feGaussianBlur
            data-part="goo-blur"
            in="SourceGraphic"
            stdDeviation={0}
            result="blur"
          />
          <feColorMatrix
            in="blur"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
          />
        </filter>
      </defs>
      <g data-part="goo">
        <g clipPath="url(#hero-intro-wipe)" fill="currentColor">
          {LETTERS.map((letter) => (
            <path
              key={letter.id}
              data-letter={letter.id}
              d={letter.d}
              fillOpacity={1}
              stroke="currentColor"
              strokeWidth={0}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
        {/*
        La masa en que se funden las letras amontonadas; de ella sale roki:
        toma la silueta de su cabeza y se desvanece sobre el trazo.
      */}
        <path
          data-part="morph"
          d={PILE_PATHS[0]}
          fill="currentColor"
          fillOpacity={1}
          stroke="currentColor"
          strokeWidth={0}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* roki en trazo. La cabeza aparece tapada por la silueta y queda a la
          vista cuando la mancha se desvanece. */}
      <g
        transform={`translate(${ox} ${oy}) scale(${s})`}
        fill="none"
        stroke="currentColor"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path data-part="intro-head" d={head} data-curve={HEAD_CURVE} />
        <path data-part="intro-shoulder" d={shoulder} />
        <path data-part="intro-eye" d={eye} />
        {/* La caja del dibujo: con ella se mide desde dónde vuela roki. */}
        <rect
          data-part="intro-box"
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          stroke="none"
        />
      </g>
    </svg>
  );
}

/** El logo: la misma palabra a mano, chica, en el color del texto. */
export function HandwrittenLogo() {
  return (
    <svg className="hero-logo" viewBox={viewBox} aria-hidden="true">
      {LETTERS.map((letter) => (
        <path key={letter.id} d={letter.d} fill="currentColor" />
      ))}
    </svg>
  );
}
