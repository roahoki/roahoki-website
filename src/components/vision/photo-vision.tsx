"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { pageTransitionDelay } from "@/lib/motion/page-transition";
import { MOTION_OK } from "@/lib/motion/tokens";
import {
  type Box,
  formatConfidence,
  jitter,
  machineBoxPath,
  seeded,
} from "./detection";
import {
  connect,
  coverCrop,
  findCorners,
  type Point,
  toGray,
} from "./features";
import { runMachine } from "./machine";
import { placeTag, Tag, unitsPerPx } from "./tag";

export type PhotoDetection = {
  label: string;
  confidence: number;
  /** En px de la imagen original. */
  box: Box;
  /** La etiqueta va dentro de la caja: arriba se saldría de la foto. */
  tagInside?: boolean;
};

const TAG_PX = 12;
/** En una foto angosta las etiquetas de 12 px se comen la foto. */
const TAG_PX_SMALL = 10;
const SMALL_PHOTO_PX = 240;
const POINT_PX = 3.5;
/** Ancho de la copia en que se buscan las esquinas: sobra y toma pocos ms. */
const SAMPLE_WIDTH = 96;
/** Un respiro tras aparecer, en segundos: primero la foto y después la máquina. */
const LOOK_DELAY = 0.15;
/** Un punto cada tantos px de ancho de foto, entre 5 y 10. */
const PX_PER_POINT = 40;

/**
 * La máquina mirando una foto, con el mismo lenguaje que en el inicio. Con
 * `detections` dibuja cajas con nombre puestas a mano (los experimentos). Con
 * `label` busca sola las esquinas de la foto que tiene al lado y encierra lo que
 * encontró: así funciona con cualquier foto que se suba al logbook.
 *
 * Es adorno: los lectores de pantalla no la ven y no recibe toques.
 */
export function PhotoVision(
  props:
    | { detections: PhotoDetection[]; image: { width: number; height: number } }
    | { label: string; seed: number },
) {
  const svg = useRef<SVGSVGElement>(null);
  const boxes = useRef<(SVGPathElement | null)[]>([]);
  const tags = useRef<(SVGGElement | null)[]>([]);
  const mesh = useRef<SVGPathElement>(null);
  const dots = useRef<SVGPathElement>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    let still = true;
    let points: Point[] = [];

    const draw = (tick: number) => {
      const current = latest.current;
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width === 0) return;
      const rand = seeded(still ? 3 : tick * 4099);
      const shakePx = still ? 0 : 1.5;
      const tagPx = width < SMALL_PHOTO_PX ? TAG_PX_SMALL : TAG_PX;

      let detections: PhotoDetection[];
      if ("detections" in current) {
        detections = current.detections;
      } else {
        // En px de pantalla: la caja encierra los puntos.
        el.setAttribute("viewBox", `0 0 ${width} ${height}`);
        const moved = points.map(({ x, y }) => ({
          x: x * width + (rand() * 2 - 1) * shakePx,
          y: y * height + (rand() * 2 - 1) * shakePx,
        }));
        mesh.current?.setAttribute(
          "d",
          connect(points)
            .map(
              ([a, b]) =>
                `M${moved[a].x.toFixed(1)} ${moved[a].y.toFixed(1)}L${moved[b].x.toFixed(1)} ${moved[b].y.toFixed(1)}`,
            )
            .join(""),
        );
        dots.current?.setAttribute(
          "d",
          moved
            .map(
              ({ x, y }) =>
                `M${(x - POINT_PX).toFixed(1)} ${y.toFixed(1)}a${POINT_PX} ${POINT_PX} 0 1 0 ${2 * POINT_PX} 0a${POINT_PX} ${POINT_PX} 0 1 0 ${-2 * POINT_PX} 0`,
            )
            .join(""),
        );
        detections =
          points.length < 2
            ? []
            : [
                {
                  label: current.label,
                  confidence: 0.8 + seeded(current.seed)() * 0.16,
                  box: around(points, width, height),
                },
              ];
      }

      const unit = unitsPerPx(el);
      boxes.current.forEach((path, i) => {
        const detection = detections[i];
        const group = tags.current[i];
        if (group) group.style.display = detection ? "" : "none";
        path?.setAttribute("d", "");
        if (!detection) return;
        const box = jitter(detection.box, shakePx * unit, rand);
        path?.setAttribute("d", machineBoxPath(box));
        const confidence = detection.confidence + (rand() * 2 - 1) * 0.03;
        const size = tagPx * unit;
        placeTag(
          group,
          `${detection.label} · ${formatConfidence(confidence)}`,
          box.x,
          detection.tagInside ? box.y + size * 1.6 : box.y,
          size,
        );
      });
    };

    const photo = el.parentElement?.querySelector("img");
    const look = () => {
      if (!("detections" in latest.current) && photo)
        points = cornersOf(photo, el.clientWidth, el.clientHeight);
      draw(0);
    };
    // Recién cuando la foto entra en pantalla, y nunca encima de una transición:
    // leer los píxeles de todas juntas la trababa.
    let pending: gsap.core.Tween | null = null;
    const schedule = () => {
      pending = gsap.delayedCall(pageTransitionDelay() + LOOK_DELAY, look);
    };
    const arrival = new IntersectionObserver((entries) => {
      // La última: con la página ocupada pueden llegar varias juntas.
      if (!entries.at(-1)?.isIntersecting) return;
      arrival.disconnect();
      if (photo && !photo.complete)
        photo.addEventListener("load", schedule, { once: true });
      else schedule();
    });
    arrival.observe(el);

    const resize = new ResizeObserver(() => draw(0));
    resize.observe(el);

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Solo tiembla la foto que se está viendo.
      let stop: (() => void) | null = null;
      const seen = new IntersectionObserver((entries) => {
        stop?.();
        still = !entries.at(-1)?.isIntersecting;
        stop = still ? null : runMachine({ step: draw });
      });
      seen.observe(el);
      return () => {
        seen.disconnect();
        stop?.();
        still = true;
      };
    });
    return () => {
      arrival.disconnect();
      pending?.kill();
      photo?.removeEventListener("load", schedule);
      resize.disconnect();
      mm.revert();
    };
  }, []);

  const named = "detections" in props;
  return (
    <svg
      ref={svg}
      className="cv-photo"
      data-reveal="vision"
      aria-hidden="true"
      {...(named && {
        viewBox: `0 0 ${props.image.width} ${props.image.height}`,
        // El mismo recorte que la foto: llena el marco apoyada abajo.
        preserveAspectRatio: "xMidYMax slice",
      })}
    >
      <path ref={mesh} className="cv-photo-mesh" />
      {(named ? props.detections : [null]).map((detection, i) => (
        <g key={detection?.label ?? "auto"}>
          <path
            ref={(node) => {
              boxes.current[i] = node;
            }}
            className="pv-cv-line"
          />
          <Tag
            ref={(node) => {
              tags.current[i] = node;
            }}
          />
        </g>
      ))}
      <path ref={dots} className="pv-cv-point" />
    </svg>
  );
}

/** La caja que encierra los puntos, con aire. */
function around(points: Point[], width: number, height: number): Box {
  const pad = 14;
  const xs = points.map(({ x }) => x * width);
  const ys = points.map(({ y }) => y * height);
  const x = Math.max(4, Math.min(...xs) - pad);
  // Arriba queda lugar para la etiqueta, que va sobre la caja.
  const y = Math.max(TAG_PX * 1.6 + 4, Math.min(...ys) - pad);
  return {
    x,
    y,
    w: Math.min(width - 4, Math.max(...xs) + pad) - x,
    h: Math.min(height - 4, Math.max(...ys) + pad) - y,
  };
}

function cornersOf(
  photo: HTMLImageElement,
  width: number,
  height: number,
): Point[] {
  if (width === 0 || height === 0) return [];
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_WIDTH;
  canvas.height = Math.max(1, Math.round((SAMPLE_WIDTH * height) / width));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  try {
    // El mismo recorte que hace el marco (`object-fit: cover`), o los puntos
    // quedarían corridos en las fotos muy altas o muy anchas.
    const [x = 50, y = 50] = getComputedStyle(photo)
      .objectPosition.split(" ")
      .map(Number.parseFloat);
    const crop = coverCrop(
      { width: photo.naturalWidth, height: photo.naturalHeight },
      { width, height },
      { x: x / 100, y: y / 100 },
    );
    context.drawImage(
      photo,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    return findCorners(toGray(data), canvas.width, canvas.height, {
      count: Math.min(10, Math.max(5, Math.round(width / PX_PER_POINT))),
      gap: 0.16,
    });
  } catch {
    // Una foto servida desde otro dominio no se puede leer: queda sin puntos.
    return [];
  }
}
