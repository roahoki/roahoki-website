/**
 * Contenido de la portada, separado del diseño: cambiar un link o una foto es
 * tocar solo este archivo.
 *
 * Las fotos son capturas de adónde lleva cada link (`public/labs/portada/`,
 * 2560 × 1440). Solo se ven en escritorio: en el celular un toque entra
 * directo. Para cambiar una, se reemplaza su archivo.
 */

type Spot =
  | "top-center"
  | "middle-left"
  | "middle-right"
  | "bottom-center"
  | "bottom-right";

export type Shot = {
  src: string;
  /** Vacío: es un adelanto decorativo de la página a la que lleva el link. */
  alt: string;
};

export type PortadaLink = {
  id: string;
  label: string;
  href: string;
  spot: Spot;
  external?: boolean;
  /** Sin foto, apuntar al link deja el fondo liso. */
  shot?: Shot;
};

function shot(name: string, alt = ""): Shot {
  return { src: `/labs/portada/${name}.jpg`, alt };
}

export const links: readonly PortadaLink[] = [
  {
    id: "instagram",
    label: "instagram",
    href: "https://www.instagram.com/roahoki/",
    spot: "top-center",
    external: true,
    shot: shot("instagram"),
  },
  {
    // TODO: "laboratorios" lleva a Soy un fatalista mientras no haya una
    // página que los junte.
    id: "laboratorios",
    label: "laboratorios",
    href: "/soy-un-fatalista",
    spot: "middle-left",
    shot: shot("laboratorios"),
  },
  {
    // Trabajos es la trayectoria: hoy vive en /experience.
    id: "trabajos",
    label: "trabajos",
    href: "/experience",
    spot: "middle-right",
    shot: shot("trabajos"),
  },
  {
    id: "logbook",
    label: "logbook",
    href: "/",
    spot: "bottom-center",
    shot: shot("logbook"),
  },
  {
    id: "contacto",
    label: "contacto",
    href: "https://www.linkedin.com/in/joaquin-peralta-perez/",
    spot: "bottom-right",
    // LinkedIn no deja ver nada sin sesión: no hay qué capturar.
    external: true,
  },
];
