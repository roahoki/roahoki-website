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
  | "top-right"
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

// TODO: "trabajos" y "laboratorios" apuntan a lo que existe hoy; cuando esté el
// cine, "trabajos" lleva ahí.
export const links: readonly PortadaLink[] = [
  {
    id: "trabajos",
    label: "trabajos",
    href: "/projects",
    spot: "top-center",
    shot: shot("trabajos"),
  },
  {
    id: "contacto",
    label: "contacto",
    href: "mailto:hola@roahoki.com",
    spot: "top-right",
    external: true,
    shot: shot("contacto"),
  },
  {
    id: "laboratorios",
    label: "laboratorios",
    href: "/soy-un-fatalista",
    spot: "middle-left",
    shot: shot("laboratorios"),
  },
  {
    id: "logbook",
    label: "logbook",
    href: "/",
    spot: "middle-right",
    shot: shot("logbook"),
  },
  {
    id: "instagram",
    label: "instagram",
    href: "https://www.instagram.com/roahoki/",
    spot: "bottom-center",
    external: true,
    shot: shot("instagram"),
  },
  {
    id: "sobre",
    label: "sobre mí",
    href: "/experience",
    spot: "bottom-right",
    shot: shot("sobre"),
  },
];
