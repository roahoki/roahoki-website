"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  type Box,
  formatConfidence,
  jitter,
  machineBoxPath,
  seeded,
} from "@/components/vision/detection";
import { runMachine } from "@/components/vision/machine";
import { placeTag, Tag, unitsPerPx } from "@/components/vision/tag";
import { MOTION_OK } from "@/lib/motion/tokens";

/** El recorte de la foto (sin fondo), en px. Todo lo de abajo va en estas unidades. */
const PHOTO = { width: 1183, height: 1191 };

type Detection = {
  label: string;
  confidence: number;
  box: Box;
  /** La etiqueta va arriba a la izquierda, salvo que choque con otra. */
  tagBelow?: boolean;
};

// Lo que la máquina encuentra en la foto, medido sobre el recorte.
const DETECTIONS: Detection[] = [
  {
    label: "persona",
    confidence: 0.98,
    box: { x: 4, y: 4, w: 1174, h: 1182 },
    // Arriba se pisaría con la de la mano.
    tagBelow: true,
  },
  {
    label: "joaquín",
    confidence: 0.93,
    // La cabeza entera, con el pelo adentro: una caja a la altura de la frente
    // lo tapaba con la etiqueta.
    box: { x: 684, y: 160, w: 324, h: 412 },
  },
  {
    label: "mano · saludo",
    confidence: 0.81,
    box: { x: 254, y: 6, w: 270, h: 288 },
  },
  { label: "tatuaje", confidence: 0.44, box: { x: 210, y: 334, w: 64, h: 66 } },
];

// El esqueleto de la pose: muñeca, codo, hombros y cuello. Nada encima de la
// cara: con puntos ahí, a Joaquín no se le reconoce.
const JOINTS: [number, number][] = [
  [300, 268],
  [22, 598],
  [310, 552],
  [815, 602],
  [1095, 768],
];
const BONES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
];

const TAG_PX = 12;
const POINT_PX = 4;

function circlesPath(points: [number, number][], r: number): string {
  return points
    .map(
      ([x, y]) =>
        `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    )
    .join("");
}

function linesPath(
  points: [number, number][],
  pairs: [number, number][],
): string {
  return pairs
    .map(
      ([a, b]) =>
        `M${points[a][0].toFixed(1)} ${points[a][1].toFixed(1)}L${points[b][0].toFixed(1)} ${points[b][1].toFixed(1)}`,
    )
    .join("");
}

/**
 * Detrás de roki: la foto de Joaquín, sin fondo sobre la cuadrícula, y la
 * máquina leyéndolo encima: cajas con etiqueta y el esqueleto de la pose. Tiembla a saltos, como el resto de la capa.
 */
export function ProfileScan() {
  const svg = useRef<SVGSVGElement>(null);
  const boxes = useRef<(SVGPathElement | null)[]>([]);
  const tags = useRef<(SVGGElement | null)[]>([]);
  const bones = useRef<SVGPathElement>(null);
  const points = useRef<SVGPathElement>(null);

  useEffect(() => {
    let still = true;
    const draw = (tick: number) => {
      const rand = seeded(still ? 3 : tick * 4099);
      const unit = unitsPerPx(svg.current);
      const shake = still ? 0 : 4;
      DETECTIONS.forEach((detection, i) => {
        const box = jitter(detection.box, shake, rand);
        boxes.current[i]?.setAttribute("d", machineBoxPath(box));
        const confidence = detection.confidence + (rand() * 2 - 1) * 0.03;
        const text = `${detection.label} · ${formatConfidence(confidence)}`;
        const size = TAG_PX * unit;
        if (detection.tagBelow) {
          placeTag(
            tags.current[i],
            text,
            box.x + box.w,
            box.y + box.h + size * 1.6,
            size,
            "end",
          );
        } else {
          placeTag(tags.current[i], text, box.x, box.y, size);
        }
      });
      const move = ([x, y]: [number, number]): [number, number] => [
        x + (rand() * 2 - 1) * shake * 0.5,
        y + (rand() * 2 - 1) * shake * 0.5,
      ];
      const joints = JOINTS.map(move);
      bones.current?.setAttribute("d", linesPath(joints, BONES));
      points.current?.setAttribute("d", circlesPath(joints, POINT_PX * unit));
    };

    draw(0);
    // Las etiquetas se miden en px: al cambiar el tamaño, se vuelven a ubicar.
    const observer = new ResizeObserver(() => {
      if (still) draw(0);
    });
    if (svg.current) observer.observe(svg.current);

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      still = false;
      const stop = runMachine({ step: draw });
      return () => {
        stop();
        still = true;
      };
    });
    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div className="pv-profile">
      <Image
        src="/home/joaquin.webp"
        alt="Joaquín con polera negra, sonriendo y saludando con la mano en alto."
        width={PHOTO.width}
        height={PHOTO.height}
        sizes="(max-width: 720px) 92vw, 560px"
      />
      <svg
        ref={svg}
        className="pv-profile-cv pv-cv"
        viewBox={`0 0 ${PHOTO.width} ${PHOTO.height}`}
        overflow="visible"
        aria-hidden="true"
      >
        <path ref={bones} className="pv-cv-line" />
        {DETECTIONS.map((detection, i) => (
          <g key={detection.label}>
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
        <path ref={points} className="pv-cv-point" />
      </svg>
    </div>
  );
}
