"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { MOTION_OK } from "@/lib/motion/tokens";
import {
  album,
  fragment,
  outro,
  storyCount,
  type Track,
  tracks,
} from "./content";
import { crackPaths } from "./cracks";

gsap.registerPlugin(useGSAP);

const LAST = storyCount - 1;
// Un toque más largo que esto es "mantener para pausar", no un toque.
const TAP_MS = 300;
// Un arrastre horizontal más largo que esto es un swipe.
const SWIPE_PX = 50;

type Crack = { id: number; paths: string[] };

// La entrada no tiene foto: es la sala vacía, hecha con CSS.
const photos = [...tracks, outro];

/**
 * La sala que se rompe: el disco en historias a pantalla completa.
 *
 * Cada vez que se pasa de historia, el vidrio entre el visitante y la sala se
 * agrieta desde donde tocó, y la sala se oscurece. Las grietas no se curan al
 * volver atrás: solo "volver a entrar" las borra. Con movimiento reducido no
 * hay destello, temblor, parpadeo ni avance solo; las grietas aparecen
 * enteras.
 */
export function BrokenRoom() {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const press = useRef<{ x: number; y: number; t: number } | null>(null);
  const damage = useRef(0);
  const nextId = useRef(0);
  const [index, setIndex] = useState(0);
  const [cracks, setCracks] = useState<Crack[]>([]);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);

  damage.current = index / LAST;

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // El tubo fluorescente falla, y falla más mientras más rota la sala.
      mm.add(MOTION_OK, () => {
        let call: gsap.core.Tween | null = null;
        const flicker = () => {
          call = gsap.delayedCall(1.5 + Math.random() * 4, () => {
            if (damage.current > 0.15) {
              gsap
                .timeline()
                .set(".suf-room__flicker", {
                  opacity: 0.25 + damage.current / 2,
                })
                .set(".suf-room__flicker", { opacity: 0 }, 0.06)
                .set(
                  ".suf-room__flicker",
                  { opacity: damage.current / 2 },
                  0.14,
                )
                .set(".suf-room__flicker", { opacity: 0 }, 0.2);
            }
            flicker();
          });
        };
        flicker();
        return () => call?.kill();
      });
    },
    { scope: root },
  );

  const motionOk = () =>
    typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

  /** El golpe: destello de flash y temblor de la sala. */
  const hit = contextSafe(() => {
    if (!motionOk()) return;
    gsap.fromTo(
      ".suf-room__flash",
      { opacity: 0.85 },
      { opacity: 0, duration: 0.45, ease: "power3.out" },
    );
    gsap.fromTo(
      ".suf-room__shake",
      { x: (Math.random() - 0.5) * 24, y: (Math.random() - 0.5) * 16 },
      { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" },
    );
  });

  const addCrack = useCallback((point?: { x: number; y: number }) => {
    const box = root.current?.getBoundingClientRect();
    const width = box?.width ?? 400;
    const height = box?.height ?? 800;
    // Sin punto (teclado o avance solo), el golpe cae cerca del centro.
    const x = point?.x ?? width * (0.2 + Math.random() * 0.6);
    const y = point?.y ?? height * (0.2 + Math.random() * 0.6);
    const size = Math.max(width, height) * (0.22 + Math.random() * 0.2);
    const id = nextId.current++;
    setCracks((current) => [...current, { id, paths: crackPaths(x, y, size) }]);
  }, []);

  const next = useCallback(
    (point?: { x: number; y: number }) => {
      if (index >= LAST) return;
      if (index === 0) audio.current?.play().catch(() => {});
      addCrack(point);
      hit();
      setIndex(index + 1);
    },
    [index, addCrack, hit],
  );

  const prev = useCallback(() => {
    if (index > 0) setIndex(index - 1);
  }, [index]);

  const restart = () => {
    setCracks([]);
    setIndex(0);
    if (audio.current) {
      audio.current.pause();
      audio.current.currentTime = 0;
    }
  };

  // La grieta nueva se dibuja desde el golpe hacia afuera.
  useGSAP(
    () => {
      const last = cracks.at(-1);
      if (!last || !motionOk()) return;
      gsap.fromTo(
        `[data-crack="${last.id}"] path`,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.35, ease: "power4.out" },
      );
    },
    { scope: root, dependencies: [cracks.length] },
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onPointerDown = (event: React.PointerEvent) => {
    press.current = { x: event.clientX, y: event.clientY, t: Date.now() };
    setPaused(true);
  };

  const onPointerUp = (event: React.PointerEvent) => {
    setPaused(false);
    const start = press.current;
    press.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const box = root.current?.getBoundingClientRect();
    const point = {
      x: event.clientX - (box?.left ?? 0),
      y: event.clientY - (box?.top ?? 0),
    };

    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(point);
      else prev();
      return;
    }
    if (Date.now() - start.t > TAP_MS) return;
    // Como en las historias de Instagram: el tercio izquierdo vuelve.
    if (index > 0 && point.x < (box?.width ?? 0) / 3) prev();
    else next(point);
  };

  const onPointerCancel = () => {
    press.current = null;
    setPaused(false);
  };

  const track: Track | undefined = tracks[index - 1];

  return (
    <div
      ref={root}
      className="suf-room"
      data-paused={paused || undefined}
      style={{ "--damage": damage.current } as React.CSSProperties}
    >
      <h1 className="suf-sr-only">
        {album.title}, de {album.artist}
      </h1>

      {/* biome-ignore lint/a11y/useMediaCaption: es un fragmento de música, sin palabras habladas que subtitular. */}
      <audio ref={audio} src={fragment.src} loop preload="none" />

      <div className="suf-room__shake" aria-hidden="true">
        <div
          className="suf-room__empty"
          data-active={index === 0 || undefined}
        />
        {photos.map((photo, i) => (
          <Image
            key={photo.photo}
            src={photo.photo}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            priority={i < 1}
            className="suf-room__photo"
            data-active={i + 1 === index || undefined}
            style={{ objectPosition: photo.focus }}
          />
        ))}
        <div className="suf-room__dark" />
        <div className="suf-room__flicker" />
        <svg className="suf-room__cracks">
          <title>Grietas</title>
          {cracks.map((crack) => (
            <g key={crack.id} data-crack={crack.id}>
              {crack.paths.map((d) => (
                <path key={d} d={d} pathLength={1} />
              ))}
            </g>
          ))}
        </svg>
        <div className="suf-room__grain" />
        <div className="suf-room__flash" />
      </div>

      {/* La superficie que se toca: va debajo de los textos y botones. */}
      <div
        className="suf-room__touch"
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onPointerCancel}
      />

      {index > 0 && (
        <header className="suf-room__top">
          <ol className="suf-bars" aria-hidden="true">
            {Array.from({ length: LAST }, (_, i) => {
              const story = i + 1;
              const state =
                story < index ? "done" : story === index ? "active" : "next";
              return (
                <li key={story} className="suf-bars__bar" data-state={state}>
                  <span
                    // La key reinicia la animación cada vez que se entra.
                    key={state === "active" ? `a${index}` : state}
                    className="suf-bars__fill"
                    onAnimationEnd={
                      state === "active" && track ? () => next() : undefined
                    }
                  />
                </li>
              );
            })}
          </ol>
          <div className="suf-room__controls">
            {track ? (
              <span className="suf-tag">
                {track.number} / {String(tracks.length).padStart(2, "0")}
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="suf-mute"
              aria-pressed={muted}
              onClick={() => {
                const muteNow = !muted;
                if (audio.current) audio.current.muted = muteNow;
                setMuted(muteNow);
              }}
            >
              {muted ? "sonido: no" : "sonido: sí"}
            </button>
          </div>
        </header>
      )}

      <div className="suf-room__story" aria-live="polite">
        {index === 0 && (
          <section className="suf-intro">
            <Image
              src="/labs/soy-un-fatalista/lettering.webp"
              alt=""
              width={1800}
              height={500}
              priority
              className="suf-intro__lettering"
            />
            <p className="suf-intro__by">
              {album.artist} · {album.year} · {tracks.length} temas
            </p>
            <p className="suf-intro__cta">toca para entrar</p>
            <p className="suf-intro__hint">(con sonido)</p>
          </section>
        )}

        {track && (
          <section className="suf-track" key={track.number}>
            <h2 className="suf-display suf-track__title">{track.title}</h2>
            {track.quote && <p className="suf-track__quote">{track.quote}</p>}
          </section>
        )}

        {index === LAST && (
          <section className="suf-outro">
            <h2 className="suf-display suf-outro__title">
              <span className="suf-outro__line">S-S-Soy un</span>{" "}
              <span className="suf-outro__line">
                fa-fa-<span className="suf-sr-only">talista</span>
              </span>
            </h2>
            <a className="suf-outro__listen" href={album.listenUrl}>
              escucha el disco completo
            </a>
            <button
              type="button"
              className="suf-outro__again"
              onClick={restart}
            >
              volver a entrar
            </button>
            <p className="suf-outro__credit">
              Propuesta no oficial de roahoki. Fotos y música de {album.artist}.
            </p>
          </section>
        )}
      </div>

      <p className="suf-stamp" aria-hidden="true">
        14 11 &apos;26
      </p>

      <div className="suf-sr-only">
        <button type="button" onClick={prev} disabled={index === 0}>
          Historia anterior
        </button>
        <button type="button" onClick={() => next()} disabled={index === LAST}>
          Historia siguiente
        </button>
      </div>
    </div>
  );
}
