"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { MOTION_OK } from "@/lib/motion/tokens";
import {
  album,
  intro,
  outro,
  outroLines,
  storyCount,
  type Track,
  tracks,
} from "./content";
import { breakGlass } from "./cracks";
import { GlassLayer } from "./glass-layer";
import { GlassSound } from "./glass-sound";
import { PhotoPlane } from "./photo-plane";
import { StretchedWord } from "./stretched-word";

gsap.registerPlugin(useGSAP);

const LAST = storyCount - 1;
// Un toque más largo que esto es "mantener para pausar", no un toque.
const TAP_MS = 300;
// Un arrastre horizontal más largo que esto es un swipe.
const SWIPE_PX = 50;

type Cut = { id: number; word: string };

// La entrada no tiene foto: es la sala vacía, hecha con CSS.
const photos = [...tracks, outro].map(({ photo, focus }) => ({
  src: photo,
  focus,
}));

const motionOk = () =>
  typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

/**
 * La sala que se rompe: el disco en historias a pantalla completa.
 *
 * Cada vez que se pasa de historia, el vidrio entre el visitante y la sala se
 * agrieta desde donde tocó, hay un destello de flash y el nombre del tema
 * aparece estirado sobre el negativo de la foto, hasta comprimirse en el
 * título. La foto es una hoja en WebGL que se dobla al arrastrarla. Las
 * grietas no se curan al volver atrás: solo "volver a entrar" las borra.
 *
 * Con movimiento reducido no hay destello, temblor, corte, parpadeo, hoja que
 * se dobla ni avance solo; las grietas aparecen enteras.
 */
export function BrokenRoom() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glassView = useRef<HTMLCanvasElement>(null);
  const plane = useRef<PhotoPlane | null>(null);
  const glass = useRef<GlassLayer | null>(null);
  const sound = useRef(new GlassSound());
  const audio = useRef<HTMLAudioElement>(null);
  const press = useRef<{ x: number; y: number; t: number } | null>(null);
  const damage = useRef(0);
  const [index, setIndex] = useState(0);
  const [cracks, setCracks] = useState(0);
  const [cut, setCut] = useState<Cut | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [webgl, setWebgl] = useState(false);

  damage.current = index / LAST;

  // El vidrio siempre; la hoja en WebGL (que además refracta la foto a través
  // del vidrio) solo con movimiento. Sin WebGL quedan las imágenes y el vidrio
  // dibujado encima.
  useEffect(() => {
    const view = glassView.current;
    if (!view) return;
    const layer = new GlassLayer(view, () =>
      plane.current?.setGlass(layer.map),
    );
    glass.current = layer;
    const observer = new ResizeObserver(() => layer.resize());
    observer.observe(view);

    const created =
      canvas.current && motionOk()
        ? PhotoPlane.create(canvas.current, photos)
        : null;
    if (created) {
      plane.current = created;
      created.setGlass(layer.map);
      setWebgl(true);
    }
    return () => {
      observer.disconnect();
      layer.destroy();
      created?.destroy();
      glass.current = null;
      plane.current = null;
    };
  }, []);

  useEffect(() => {
    if (plane.current) plane.current.index = index - 1;
  }, [index]);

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

  /** El golpe: sonido y vibración; con movimiento, además destello, temblor y
   * la hoja que se sacude. */
  const hit = contextSafe((direction: number) => {
    sound.current.play();
    navigator.vibrate?.([14, 40, 8]);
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
    if (plane.current) {
      gsap.fromTo(
        plane.current.pull,
        { value: 0.45 * direction },
        { value: 0, duration: 1.1, ease: "elastic.out(1, 0.35)" },
      );
    }
  });

  const addCrack = useCallback((point?: { x: number; y: number }) => {
    const box = root.current?.getBoundingClientRect();
    const width = box?.width ?? 400;
    const height = box?.height ?? 800;
    // Sin punto (teclado o avance solo), el golpe cae cerca del centro.
    const x = point?.x ?? width * (0.2 + Math.random() * 0.6);
    const y = point?.y ?? height * (0.2 + Math.random() * 0.6);
    const size = Math.max(width, height) * (0.3 + Math.random() * 0.2);
    glass.current?.add(breakGlass(x, y, size), motionOk());
    setCracks((count) => count + 1);
  }, []);

  /**
   * Pone a sonar el fragmento de la historia `story`, si tiene uno. Se llama
   * dentro del toque (o del avance), no en un efecto: Safari en iOS solo deja
   * sonar audio dentro del gesto que lo pide.
   */
  const playFor = useCallback((story: number) => {
    const element = audio.current;
    const src = tracks[story - 1]?.fragment?.src;
    if (!element || !src) return;
    if (element.getAttribute("src") !== src) {
      element.src = src;
      element.currentTime = 0;
    }
    element.play().catch(() => {});
  }, []);

  const next = useCallback(
    (point?: { x: number; y: number }) => {
      if (index >= LAST) return;
      playFor(index + 1);
      addCrack(point);
      hit(-1);
      const upcoming = tracks[index];
      setCut({
        id: index + 1,
        word: (upcoming ? upcoming.title : outroLines[0]).toUpperCase(),
      });
      setIndex(index + 1);
    },
    [index, addCrack, hit, playFor],
  );

  const prev = useCallback(() => {
    if (index === 0) return;
    playFor(index - 1);
    setIndex(index - 1);
  }, [index, playFor]);

  const restart = () => {
    glass.current?.clear();
    setCracks(0);
    setCut(null);
    setIndex(0);
    if (audio.current) {
      audio.current.pause();
      audio.current.removeAttribute("src");
    }
  };

  // El corte: el nombre estirado sobre el negativo de la foto nueva corre un
  // poco y se comprime hacia abajo, donde queda el título.
  useGSAP(
    () => {
      if (!cut || !motionOk()) return;
      gsap
        .timeline()
        .set(".suf-cut", {
          autoAlpha: 1,
          scaleY: 1,
          transformOrigin: "50% 100%",
        })
        .fromTo(
          ".suf-cut__word",
          { xPercent: 18 },
          { xPercent: -4, duration: 0.8, ease: "power2.out" },
          0,
        )
        .to(".suf-cut", { scaleY: 0, duration: 0.6, ease: "expo.inOut" }, 0.35)
        .set(".suf-cut", { autoAlpha: 0 });
    },
    { scope: root, dependencies: [cut?.id] },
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

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    press.current = { x: event.clientX, y: event.clientY, t: Date.now() };
    if (plane.current) gsap.killTweensOf(plane.current.pull);
    setPaused(true);
  };

  // Mientras se arrastra, la hoja sigue al dedo y se dobla.
  const onPointerMove = (event: React.PointerEvent) => {
    const start = press.current;
    if (!start || !plane.current) return;
    const width = root.current?.clientWidth ?? 400;
    const pull = (event.clientX - start.x) / (width * 0.6);
    plane.current.pull.value = Math.max(-1, Math.min(1, pull));
  };

  const release = () => {
    if (plane.current) {
      gsap.to(plane.current.pull, {
        value: 0,
        duration: 1,
        ease: "elastic.out(1, 0.4)",
      });
    }
  };

  const onPointerUp = (event: React.PointerEvent) => {
    setPaused(false);
    release();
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
    release();
  };

  const track: Track | undefined = tracks[index - 1];

  return (
    <div
      ref={root}
      className="suf-room"
      data-paused={paused || undefined}
      data-webgl={webgl || undefined}
      data-intro={index === 0 || undefined}
      data-cracks={cracks}
      style={{ "--damage": damage.current } as React.CSSProperties}
    >
      <h1 className="suf-sr-only">
        {album.title}, de {album.artist}
      </h1>

      {/* Sin src: lo pone playFor según la historia. */}
      {/* biome-ignore lint/a11y/useMediaCaption: es un fragmento de música, sin palabras habladas que subtitular. */}
      <audio ref={audio} loop preload="none" />

      <div className="suf-room__shake" aria-hidden="true">
        {photos.map((photo, i) => (
          <Image
            key={photo.src}
            src={photo.src}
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
        <canvas ref={canvas} className="suf-room__plane" />
        <div className="suf-room__dark" />
        <div className="suf-room__flicker" />
        <div className="suf-cut">
          <StretchedWord className="suf-cut__word" text={cut?.word ?? ""} />
        </div>
        <canvas ref={glassView} className="suf-room__glass" />
        <div className="suf-room__grain" />
        <div className="suf-room__flash" />
      </div>

      {/* La superficie que se toca: va debajo de los textos y botones. */}
      <div
        className="suf-room__touch"
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      />

      {/* El texto "de cromo": en difference, invierte la foto que tiene debajo. */}
      <div className="suf-chrome" aria-hidden="true">
        {track && (
          <div className="suf-chrome__track" key={track.number}>
            <StretchedWord
              className="suf-chrome__title"
              text={track.title.toUpperCase()}
            />
            {track.quote && <p className="suf-chrome__quote">{track.quote}</p>}
          </div>
        )}
        {index === LAST && (
          <div className="suf-chrome__outro">
            {outroLines.map((line) => (
              <StretchedWord
                key={line}
                className="suf-chrome__outro-line"
                text={line.toUpperCase()}
              />
            ))}
          </div>
        )}
      </div>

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
                sound.current.muted = muteNow;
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
            {/* Todo fuera de foco menos la invitación a entrar. */}
            <div className="suf-intro__blur">
              <Image
                src={intro.photo}
                alt=""
                fill
                sizes="100vw"
                priority
                className="suf-intro__photo"
                style={{ objectPosition: intro.focus }}
              />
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
            </div>
            <p className="suf-intro__cta">
              <span className="suf-intro__cta-text">toca para entrar</span>
              <span className="suf-intro__dot" aria-hidden="true" />
            </p>
            <p className="suf-intro__hint">con sonido</p>
          </section>
        )}

        {track && (
          <section className="suf-sr-only" key={track.number}>
            <h2>{track.title}</h2>
            {track.quote && <p>{track.quote}</p>}
          </section>
        )}

        {index === LAST && (
          <section className="suf-outro">
            <h2 className="suf-sr-only">{outroLines.join(" ")}</h2>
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
