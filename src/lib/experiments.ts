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
  },
];
