"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { DURATION, EASE, MOTION_OK, STAGGER } from "@/lib/motion/tokens";

gsap.registerPlugin(useGSAP);

// Cuánto sube y baja el volumen al empezar y al terminar el fragmento, en s.
// El corte es por frames del MP3: sin esto, empieza y termina de golpe.
const FADE_IN = 0.3;
const FADE_OUT = 2;

// Sobre este nivel de graves la fotocopia "salta" (se invierte un instante).
const FLASH_LEVEL = 0.82;
const FLASH_MS = 90;

type Player = {
  playing: boolean;
  elapsed: number;
  duration: number;
  toggle: () => void;
};

const PlayerContext = createContext<Player | null>(null);

export function usePlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer va dentro de <ZineStage>");
  return player;
}

/**
 * El escenario del fanzine: reproduce el fragmento y mueve los recortes.
 *
 * Los recortes llegan renderizados del servidor. Al cargar se "pegan" uno tras
 * otro; mientras suena la canción, tiemblan con los graves (cada uno según su
 * `data-suf-jolt`, que dice cuánto). Con movimiento reducido suena igual, pero
 * nada se mueve.
 */
export function ZineStage({
  src,
  seconds,
  children,
}: {
  src: string;
  seconds: number;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const graph = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    analyser: AnalyserNode;
  } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-suf-paste]", {
          opacity: 0,
          scale: 1.12,
          rotation: (i: number) => (i % 2 ? 6 : -6),
          duration: DURATION.base,
          ease: EASE.enter,
          stagger: STAGGER * 3,
        });
      });
    },
    { scope: root },
  );

  // Los recortes tiemblan con los graves solo mientras suena.
  useGSAP(
    () => {
      if (!playing) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current;
        const nodes = graph.current;
        if (!el || !nodes) return;
        const pieces = gsap.utils.toArray<HTMLElement>("[data-suf-jolt]", el);
        const bins = new Uint8Array(nodes.analyser.frequencyBinCount);
        let flashUntil = 0;

        const tick = () => {
          nodes.analyser.getByteFrequencyData(bins);
          // Los primeros bins son los graves: el bombo es lo que sacude.
          let sum = 0;
          for (let i = 0; i < 6; i++) sum += bins[i];
          const level = sum / (6 * 255);
          const kick = Math.max(0, level - 0.45) / 0.55;

          for (const [i, piece] of pieces.entries()) {
            const force = Number(piece.dataset.sufJolt) || 1;
            // Cada recorte tiembla distinto: la fase depende de su lugar.
            const wobble = Math.sin(performance.now() / 60 + i * 1.7);
            gsap.set(piece, {
              x: wobble * kick * 6 * force,
              y: -kick * 5 * force,
              rotation: wobble * kick * 2.5 * force,
            });
          }

          const now = performance.now();
          if (level > FLASH_LEVEL && now > flashUntil + FLASH_MS * 2) {
            flashUntil = now + FLASH_MS;
            el.dataset.flash = "on";
          } else if (now > flashUntil && el.dataset.flash) {
            delete el.dataset.flash;
          }
        };

        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          gsap.set(pieces, { x: 0, y: 0, rotation: 0 });
          delete el.dataset.flash;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [playing] },
  );

  // El grafo de audio se arma en el primer play: el navegador solo deja crear
  // un AudioContext que suene después de un gesto del visitante.
  const connect = useCallback((el: HTMLAudioElement) => {
    if (graph.current) return graph.current;
    const ctx = new AudioContext();
    const source = ctx.createMediaElementSource(el);
    const gain = ctx.createGain();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.6;
    source.connect(gain).connect(analyser).connect(ctx.destination);
    graph.current = { ctx, gain, analyser };
    return graph.current;
  }, []);

  const toggle = useCallback(async () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    const { ctx, gain } = connect(el);
    await ctx.resume();
    const now = ctx.currentTime;
    const left = Math.max(0, seconds - el.currentTime);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE_IN);
    if (left > FADE_OUT) {
      gain.gain.setValueAtTime(1, now + left - FADE_OUT);
    }
    gain.gain.linearRampToValueAtTime(0, now + left);
    await el.play();
  }, [connect, seconds]);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setElapsed(el.currentTime);
    const onEnded = () => {
      setPlaying(false);
      el.currentTime = 0;
      setElapsed(0);
    };
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnded);
    };
  }, []);

  useEffect(() => () => void graph.current?.ctx.close(), []);

  return (
    <PlayerContext.Provider
      value={{ playing, elapsed, duration: seconds, toggle }}
    >
      <div ref={root} className="suf-stage">
        {/* biome-ignore lint/a11y/useMediaCaption: es un fragmento musical, la letra citada está en la página */}
        <audio ref={audio} src={src} preload="none" />
        {children}
      </div>
    </PlayerContext.Provider>
  );
}
