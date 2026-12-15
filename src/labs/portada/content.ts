/**
 * Contenido de la portada, separado del diseño: cambiar un link es tocar solo
 * este archivo.
 */

type Spot =
  | "top-center"
  | "middle-left"
  | "middle-right"
  | "bottom-center"
  | "bottom-right";

export type PortadaLink = {
  id: string;
  label: string;
  href: string;
  spot: Spot;
  external?: boolean;
};

export const links: readonly PortadaLink[] = [
  {
    id: "instagram",
    label: "instagram",
    href: "https://www.instagram.com/roahoki/",
    spot: "top-center",
    external: true,
  },
  {
    // TODO: "laboratorios" lleva a Soy un fatalista mientras no haya una
    // página que los junte.
    id: "laboratorios",
    label: "laboratorios",
    href: "/soy-un-fatalista",
    spot: "middle-left",
  },
  {
    // Trabajos es la trayectoria: hoy vive en /experience.
    id: "trabajos",
    label: "trabajos",
    href: "/experience",
    spot: "middle-right",
  },
  {
    id: "logbook",
    label: "logbook",
    href: "/",
    spot: "bottom-center",
  },
  {
    id: "contacto",
    label: "contacto",
    href: "https://www.linkedin.com/in/joaquin-peralta-perez/",
    spot: "bottom-right",
    external: true,
  },
];
