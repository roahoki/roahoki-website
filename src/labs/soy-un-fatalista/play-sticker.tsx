"use client";

import { usePlayer } from "./zine-stage";

function clock(seconds: number) {
  const s = Math.floor(seconds);
  return `0:${String(s).padStart(2, "0")}`;
}

/** El play es un recorte más: una calcomanía roja pegada en la página. */
export function PlaySticker({ title }: { title: string }) {
  const { playing, elapsed, duration, toggle } = usePlayer();

  return (
    <div className="suf-sticker">
      <button
        type="button"
        className="suf-sticker__button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={
          playing ? `Pausar ${title}` : `Escuchar 30 segundos de ${title}`
        }
      >
        <span className="suf-sticker__icon" aria-hidden="true">
          {playing ? "❚❚" : "▶"}
        </span>
        <span className="suf-sticker__label" aria-hidden="true">
          {playing ? "pará" : "dale play"}
        </span>
      </button>
      <p className="suf-sticker__time">
        {clock(elapsed)} / {clock(duration)}
      </p>
    </div>
  );
}
