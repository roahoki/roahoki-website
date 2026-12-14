/**
 * Contenido de la portada, separado del diseño: cambiar un link o una foto es
 * tocar solo este archivo.
 *
 * Las fotos son placeholders en HD (`public/labs/portada/`). Para cambiar una,
 * se reemplazan sus dos archivos con el mismo nombre: `-desktop` horizontal y
 * `-mobile` vertical.
 */

export type Spot =
  | "top-center"
  | "middle-left"
  | "middle-right"
  | "bottom-center"
  | "bottom-right";

export type Shot = {
  desktop: string;
  mobile: string;
  /** Vacío mientras sea placeholder: no describe nada que valga leer. */
  alt: string;
};

export type PortadaLink = {
  id: string;
  label: string;
  href: string;
  spot: Spot;
  external?: boolean;
  shot: Shot;
};

function shot(name: string, alt = ""): Shot {
  return {
    desktop: `/labs/portada/${name}-desktop.jpg`,
    mobile: `/labs/portada/${name}-mobile.jpg`,
    alt,
  };
}

/** La foto que se ve cuando no se está apuntando a ningún link. */
export const restShot = shot("reposo");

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
    external: true,
    shot: shot("contacto"),
  },
];
