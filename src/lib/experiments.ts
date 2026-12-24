import type { PhotoDetection } from "@/components/vision/photo-vision";

/**
 * Las piezas de `/experimentos`, de la más nueva a la más vieja. Es una lista
 * a mano y no se lee de `src/labs/`: el núcleo no importa laboratorios, y no
 * todo laboratorio se muestra acá (algunos no se enlazan a propósito).
 */
export type Experiment = {
  slug: string;
  title: string;
  year: number;
  summary: string;
  image: { src: string; width: number; height: number; alt: string };
  /** Lo que la máquina encuentra en la imagen, medido sobre ella. */
  detections: PhotoDetection[];
  /** Sin link mientras la pieza siga en obra. */
  href?: string;
};

export const EXPERIMENTS: readonly Experiment[] = [
  {
    slug: "laventanita",
    title: "La Ventanita",
    year: 2026,
    summary:
      "Un sitio para una heladería de Providencia. Es una propuesta no oficial.",
    image: {
      src: "/experimentos/la-ventanita.webp",
      width: 1440,
      height: 960,
      alt: "Un vaso de helado de chirimoya alegre volcado sobre su barquillo, en fondo azul, con el logo de La Ventanita encima.",
    },
    detections: [
      {
        label: "helado",
        confidence: 0.96,
        box: { x: 84, y: 60, w: 780, h: 640 },
        tagInside: true,
      },
      {
        label: "barquillo",
        confidence: 0.91,
        box: { x: 712, y: 268, w: 640, h: 340 },
      },
      {
        label: "letra a mano",
        confidence: 0.84,
        box: { x: 66, y: 652, w: 1312, h: 300 },
      },
    ],
    href: "/laventanita",
  },
  {
    slug: "soy-un-fatalista",
    title: "Soy un fatalista",
    year: 2026,
    summary:
      "Una experiencia web para el disco de easykid. Es una propuesta no oficial.",
    image: {
      src: "/experimentos/soy-un-fatalista.webp",
      width: 1440,
      height: 960,
      alt: "Una persona con el brazo tatuado en alto en una sala blanca, detrás de un vidrio trizado, con la palabra DOWN enorme encima.",
    },
    detections: [
      {
        label: "vidrio roto",
        confidence: 0.88,
        box: { x: 480, y: 140, w: 620, h: 600 },
      },
      {
        label: "cara",
        confidence: 0.95,
        box: { x: 650, y: 505, w: 250, h: 380 },
      },
      {
        label: "texto",
        confidence: 0.79,
        box: { x: 26, y: 664, w: 1390, h: 222 },
      },
    ],
    href: "/soy-un-fatalista",
  },
];
