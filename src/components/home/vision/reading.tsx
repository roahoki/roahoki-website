"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import {
  type Box,
  boxPath,
  formatConfidence,
  inflate,
  jitter,
  seeded,
} from "@/components/vision/detection";
import { runMachine } from "@/components/vision/machine";
import { placeTag, Tag, unitsPerPx } from "@/components/vision/tag";
import { MOTION_OK } from "@/lib/motion/tokens";
import { LETTERS, WORD_VIEWBOX } from "../handwriting";

/**
 * Lo que la máquina cree leer en cada letra: dos candidatos con su
 * confianza. A veces gana el bueno y a veces no, así cada pasada lee algo
 * un poco distinto.
 */
const CANDIDATES: Record<string, [string, number][]> = {
  r: [
    ["r", 0.94],
    ["n", 0.04],
  ],
  o: [
    ["o", 0.71],
    ["a", 0.2],
  ],
  a: [
    ["d", 0.38],
    ["a", 0.35],
  ],
  h: [
    ["h", 0.88],
    ["b", 0.07],
  ],
  o2: [
    ["o", 0.66],
    ["0", 0.21],
  ],
  k: [
    ["lc", 0.29],
    ["k", 0.27],
  ],
  i: [
    ["i", 0.91],
    ["l", 0.06],
  ],
};

/** Las letras que lee, con la i y su punto como una sola. */
const GLYPHS = LETTERS.filter((letter) => letter.id !== "idot").map(
  (letter) => letter.id,
);

const PAD = { top: 46, side: 14, bottom: 14 };
const VIEWBOX = {
  x: WORD_VIEWBOX.x - PAD.side,
  y: WORD_VIEWBOX.y - PAD.top,
  w: WORD_VIEWBOX.width + PAD.side * 2,
  h: WORD_VIEWBOX.height + PAD.top + PAD.bottom,
};
/** Pasos del detector que tarda la línea en cruzar la palabra. */
const SWEEP_STEPS = 26;
/** Pasos que se queda mostrando lo que leyó antes de volver a leer. */
const HOLD_STEPS = 24;
const TAG_PX = 12;
/** En el celular las letras son chicas: con 12 px las etiquetas se pisan. */
const TAG_PX_MOBILE = 10;

type Read = { char: string; confidence: number };

function readPass(pass: number): Read[] {
  const rand = seeded(pass * 104729 + 3);
  return GLYPHS.map((id) => {
    const [first, second] = CANDIDATES[id];
    const pickFirst = rand() < first[1] / (first[1] + second[1]);
    const [char, base] = pickFirst ? first : second;
    return {
      char,
      confidence: Math.min(0.99, base + (rand() * 2 - 1) * 0.05),
    };
  });
}

/**
 * El cierre de la página. "roahoki" con la letra de Joaquín y una máquina que
 * intenta leerla (OCR): una línea la barre, cada letra recibe su caja y lo
 * que cree que dice, y abajo queda la lectura completa. Casi nunca le
 * achunta del todo.
 */
export function Reading() {
  const svg = useRef<SVGSVGElement>(null);
  const letters = useRef<(SVGPathElement | null)[]>([]);
  const boxes = useRef<(SVGPathElement | null)[]>([]);
  const tags = useRef<(SVGGElement | null)[]>([]);
  const scan = useRef<SVGLineElement>(null);
  const [reading, setReading] = useState(() => readPass(0));
  const still = useRef(true);
  const draw = useRef<(tick: number) => void>(() => {});

  useEffect(() => {
    // Cajas de cada letra, medidas del dibujo; la i suma su punto.
    const glyphBoxes: Box[] = GLYPHS.map((id) => {
      const parts = LETTERS.map((letter, i) => ({ letter, i })).filter(
        ({ letter }) =>
          letter.id === id || (id === "i" && letter.id === "idot"),
      );
      let minX = Number.POSITIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;
      for (const { i } of parts) {
        const b = letters.current[i]?.getBBox();
        if (!b) continue;
        minX = Math.min(minX, b.x);
        minY = Math.min(minY, b.y);
        maxX = Math.max(maxX, b.x + b.width);
        maxY = Math.max(maxY, b.y + b.height);
      }
      return inflate({ x: minX, y: minY, w: maxX - minX, h: maxY - minY }, 3);
    });

    let pass = 0;
    let current = readPass(0);
    const cycle = SWEEP_STEPS + HOLD_STEPS;

    draw.current = (tick) => {
      const isStill = still.current;
      const phase = isStill ? cycle - 1 : tick % cycle;
      if (!isStill && phase === 0) {
        pass += 1;
        current = readPass(pass);
      }
      const rand = seeded(isStill ? 5 : tick * 6151);
      const unit = unitsPerPx(svg.current);
      const tagPx = window.matchMedia("(max-width: 720px)").matches
        ? TAG_PX_MOBILE
        : TAG_PX;
      const left = WORD_VIEWBOX.x;
      const sweep = Math.min(1, phase / SWEEP_STEPS);
      const scanX = left + sweep * WORD_VIEWBOX.width;
      const scanning = !isStill && phase < SWEEP_STEPS;
      if (scan.current) {
        scan.current.style.visibility = scanning ? "" : "hidden";
        scan.current.setAttribute("x1", scanX.toFixed(1));
        scan.current.setAttribute("x2", scanX.toFixed(1));
      }
      glyphBoxes.forEach((box, i) => {
        const seen = !scanning || scanX >= box.x + box.w / 2;
        const boxEl = boxes.current[i];
        const tagEl = tags.current[i];
        if (boxEl) boxEl.style.visibility = seen ? "" : "hidden";
        if (tagEl) tagEl.style.visibility = seen ? "" : "hidden";
        if (!seen) return;
        const shaken = jitter(box, isStill ? 0 : 0.8, rand);
        boxEl?.setAttribute(
          "d",
          boxPath(shaken, "machine", tick * 7 + i, 0.35),
        );
        const read = current[i];
        // Alternadas arriba y abajo de la palabra para que no se pisen.
        // La última se apoya hacia adentro: si no, en el celular se sale.
        const last = i === glyphBoxes.length - 1;
        placeTag(
          tagEl ?? null,
          `${read.char} ${formatConfidence(read.confidence)}`,
          last ? shaken.x + shaken.w : shaken.x,
          i % 2 === 0 ? shaken.y : shaken.y - tagPx * unit * 1.9,
          tagPx * unit,
          last ? "end" : "start",
        );
      });
      if (!scanning && phase === SWEEP_STEPS) setReading(current);
      if (isStill) setReading(current);
    };

    const mm = gsap.matchMedia();
    still.current = true;
    draw.current(0);
    mm.add(MOTION_OK, () => {
      still.current = false;
      const stop = runMachine({ step: (tick) => draw.current(tick) });
      return () => {
        stop();
        still.current = true;
      };
    });
    return () => mm.revert();
  }, []);

  const word = reading.map((read) => read.char).join("");
  const average =
    reading.reduce((sum, read) => sum + read.confidence, 0) / reading.length;

  return (
    <section
      className="pv-reading pv-grid"
      aria-label="la máquina lee mi letra"
    >
      <svg
        ref={svg}
        className="pv-reading-svg"
        viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`}
        role="img"
        aria-label="roahoki, escrito a mano"
      >
        {LETTERS.map((letter, i) => (
          <path
            key={letter.id}
            ref={(el) => {
              letters.current[i] = el;
            }}
            d={letter.d}
            fill="currentColor"
          />
        ))}
        <g className="pv-cv">
          <line
            ref={scan}
            className="pv-cv-line"
            y1={VIEWBOX.y + 8}
            y2={VIEWBOX.y + VIEWBOX.h - 4}
            style={{ visibility: "hidden" }}
          />
          {GLYPHS.map((id, i) => (
            <g key={id}>
              <path
                ref={(el) => {
                  boxes.current[i] = el;
                }}
                className="pv-cv-line"
              />
              <Tag
                ref={(el) => {
                  tags.current[i] = el;
                }}
              />
            </g>
          ))}
        </g>
      </svg>
      <dl className="pv-readout pv-reading-out">
        <div>
          <dt>lectura</dt>
          <dd>“{word}”</dd>
        </div>
        <div>
          <dt>confianza</dt>
          <dd>{formatConfidence(average)}</dd>
        </div>
        <div>
          <dt>esperado</dt>
          <dd>“roahoki”</dd>
        </div>
      </dl>
    </section>
  );
}
