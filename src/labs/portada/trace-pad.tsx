"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type PointerEvent, useRef, useState } from "react";
import { MARK_PATHS } from "@/components/brand/paths";
import { MOTION_OK } from "@/lib/motion/tokens";
import {
  serializeTrace,
  strokesUntil,
  strokeToPath,
  TRACE_BOX,
  TRACE_STROKE,
  type TraceMode,
  type TraceStroke,
  traceDuration,
} from "./trace";

gsap.registerPlugin(useGSAP);

const MODES: { mode: TraceMode; label: string; hint: string }[] = [
  { mode: "r", label: "R", hint: "Escribe la R como te salga, a tu ritmo." },
  { mode: "year", label: "2026", hint: "Escribe 2026 como lo firmarías." },
];

/**
 * Margen alrededor de la caja, para que la mano se pueda pasar del borde. El
 * del año es más chico: la caja es ancha y baja, y en el celular conviene que
 * ocupe todo el ancho para escribir con el dedo.
 */
const MARGIN: Record<TraceMode, number> = { r: 0.18, year: 0.05 };

type Drawings = Record<TraceMode, TraceStroke[]>;

/**
 * Un papel para que Joaquín escriba a pulso la R y el año. Registra cada
 * trazo con sus tiempos y lo deja listo para copiar y pegárselo al agente, que
 * lo pasa a la portada. No guarda nada: el resultado vive en su portapapeles.
 *
 * Funciona con el dedo, un lápiz o el mouse. El trazo se ve con el grosor que
 * va a tener en la portada.
 */
export function TracePad() {
  const [mode, setMode] = useState<TraceMode>("r");
  const [drawings, setDrawings] = useState<Drawings>({ r: [], year: [] });
  const [ghost, setGhost] = useState(false);
  const [playhead, setPlayhead] = useState<number | null>(null);
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);
  const [canReplay, setCanReplay] = useState(false);
  // El trazo que se está dibujando, aparte de los terminados.
  const [live, setLive] = useState<TraceStroke | null>(null);

  const svg = useRef<SVGSVGElement>(null);
  // El trazo en curso y el reloj del dibujo: en refs para no esperar a React
  // entre un evento del puntero y el siguiente.
  const drawing = useRef<TraceStroke | null>(null);
  const clock = useRef<number | null>(null);
  const pointer = useRef("mouse");

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      setCanReplay(true);
      return () => setCanReplay(false);
    });
  });

  const box = TRACE_BOX[mode];
  const strokes = drawings[mode];
  const visible =
    playhead !== null
      ? strokesUntil(strokes, playhead)
      : live
        ? [...strokes, live]
        : strokes;
  const margin = MARGIN[mode];
  const viewBox = [
    -box.width * margin,
    -box.height * margin,
    box.width * (1 + 2 * margin),
    box.height * (1 + 2 * margin),
  ].join(" ");

  function toBox(event: { clientX: number; clientY: number }) {
    const el = svg.current;
    const matrix = el?.getScreenCTM()?.inverse();
    if (!el || !matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix,
    );
    return { x: point.x, y: point.y };
  }

  function addPoints(event: PointerEvent<SVGSVGElement>) {
    const stroke = drawing.current;
    if (!stroke || clock.current === null) return;
    // Los eventos que el navegador juntó entre dos cuadros: sin ellos, un
    // trazo rápido sale en tramos rectos.
    const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const e of events.length > 0 ? events : [event.nativeEvent]) {
      const point = toBox(e);
      if (!point) continue;
      stroke.push([
        point.x,
        point.y,
        e.timeStamp - clock.current,
        e.pressure || 0.5,
      ]);
    }
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (playhead !== null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = event.pointerType;
    // El reloj arranca con el primer trazo de la letra y sigue entre trazos:
    // la pausa en que se levanta el lápiz también es parte del gesto.
    if (strokes.length === 0) clock.current = event.timeStamp;
    drawing.current = [];
    setCopied(null);
    addPoints(event);
    setLive([...drawing.current]);
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!drawing.current) return;
    addPoints(event);
    setLive([...drawing.current]);
  }

  function handlePointerUp(event: PointerEvent<SVGSVGElement>) {
    const stroke = drawing.current;
    if (!stroke) return;
    addPoints(event);
    drawing.current = null;
    setLive(null);
    setDrawings((current) => ({
      ...current,
      [mode]: [...current[mode], stroke],
    }));
  }

  function undo() {
    setCopied(null);
    setDrawings((current) => {
      const next = current[mode].slice(0, -1);
      if (next.length === 0) clock.current = null;
      return { ...current, [mode]: next };
    });
  }

  function clear() {
    setCopied(null);
    clock.current = null;
    setDrawings((current) => ({ ...current, [mode]: [] }));
  }

  function switchMode(next: TraceMode) {
    drawing.current = null;
    setLive(null);
    setPlayhead(null);
    setCopied(null);
    setMode(next);
    // Cada letra tiene su propio reloj. Si ya había trazos, el siguiente
    // arranca medio segundo después del último, como si no se hubiera cambiado
    // de pestaña. `timeStamp` y `performance.now()` cuentan desde el mismo
    // origen.
    const last = drawings[next].at(-1)?.at(-1);
    clock.current = last ? performance.now() - (last[2] + 500) : null;
  }

  const replay = contextSafe(() => {
    const duration = traceDuration(strokes);
    if (duration === 0) return;
    const head = { t: 0 };
    setPlayhead(0);
    gsap.to(head, {
      t: duration,
      duration: duration / 1000,
      ease: "none",
      onUpdate: () => setPlayhead(head.t),
      onComplete: () => setPlayhead(null),
    });
  });

  async function copy() {
    const text = serializeTrace({
      kind: mode,
      box,
      pointer: pointer.current,
      strokes,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  }

  const hint = MODES.find((m) => m.mode === mode)?.hint;
  const empty = strokes.length === 0;

  return (
    <main className="trazo">
      <header className="trazo-bar">
        <h1 className="portada-sr-only">Trazo a pulso</h1>
        <div className="trazo-tabs" role="tablist" aria-label="Qué dibujar">
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              role="tab"
              aria-selected={mode === m.mode}
              className="trazo-button"
              data-active={mode === m.mode || undefined}
              onClick={() => switchMode(m.mode)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <label className="trazo-ghost">
          <input
            type="checkbox"
            checked={ghost}
            onChange={(event) => setGhost(event.target.checked)}
          />
          guía
        </label>
      </header>

      <p className="trazo-hint">{hint}</p>

      <svg
        ref={svg}
        className="trazo-paper"
        viewBox={viewBox}
        role="img"
        aria-label={`Papel para dibujar ${mode === "r" ? "la R" : "el año"}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <rect
          className="trazo-box"
          width={box.width}
          height={box.height}
          rx={8}
        />
        {ghost && mode === "r" && (
          <g className="trazo-guide" strokeWidth={TRACE_STROKE.r}>
            {MARK_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        )}
        {ghost && mode === "year" && (
          <g className="trazo-guide" strokeWidth={2}>
            {[1, 2, 3].map((cell) => (
              <line key={cell} x1={cell * 100} x2={cell * 100} y2={160} />
            ))}
            <line x1={0} x2={400} y1={150} y2={150} />
          </g>
        )}
        <g className="trazo-ink" strokeWidth={TRACE_STROKE[mode]}>
          {visible.map((stroke, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: los trazos solo se agregan o se quitan al final.
            <path key={index} d={strokeToPath(stroke)} />
          ))}
        </g>
      </svg>

      <footer className="trazo-bar trazo-actions">
        <button
          type="button"
          className="trazo-button"
          onClick={undo}
          disabled={empty}
        >
          deshacer
        </button>
        <button
          type="button"
          className="trazo-button"
          onClick={clear}
          disabled={empty}
        >
          borrar
        </button>
        {canReplay && (
          <button
            type="button"
            className="trazo-button"
            onClick={replay}
            disabled={empty || playhead !== null}
          >
            reproducir
          </button>
        )}
        <button
          type="button"
          className="trazo-button"
          data-active
          onClick={copy}
          disabled={empty}
        >
          {copied === "ok" ? "copiado" : "copiar"}
        </button>
      </footer>

      {copied === "ok" && (
        <p className="trazo-status" role="status">
          Listo: pégaselo al agente en el chat.
        </p>
      )}
      {copied === "error" && (
        <div className="trazo-status" role="status">
          <p>No se pudo copiar solo. Selecciona el texto y cópialo a mano:</p>
          <textarea
            readOnly
            rows={4}
            value={serializeTrace({
              kind: mode,
              box,
              pointer: pointer.current,
              strokes,
            })}
            onFocus={(event) => event.target.select()}
          />
        </div>
      )}
    </main>
  );
}
