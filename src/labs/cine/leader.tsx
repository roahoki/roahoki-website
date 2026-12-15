"use client";

import { useEffect, useState } from "react";

/** Los números de la cuenta y lo que dura cada uno, en ms. */
const COUNT = [3, 2, 1] as const;
const BEAT_MS = 340;

/**
 * La cuenta regresiva de la cola de una película: un círculo, la cruz y un
 * barrido que da la vuelta en cada número. Rápida, apenas un segundo; un clic
 * la salta.
 */
export function Leader({ onDone }: { onDone: () => void }) {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (beat < COUNT.length - 1) setBeat(beat + 1);
      else onDone();
    }, BEAT_MS);
    return () => window.clearTimeout(timer);
  }, [beat, onDone]);

  return (
    <button
      type="button"
      className="cine-leader"
      aria-label="Saltar la cuenta regresiva"
      onClick={(event) => {
        // Que el clic no llegue a la pantalla y pase de escena.
        event.stopPropagation();
        onDone();
      }}
    >
      <span className="cine-leader-cross" aria-hidden="true" />
      <span className="cine-leader-ring" aria-hidden="true">
        <span className="cine-leader-sweep" key={beat} />
      </span>
      <span className="cine-leader-number" aria-hidden="true">
        {COUNT[beat]}
      </span>
    </button>
  );
}
