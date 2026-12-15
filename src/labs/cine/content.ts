/**
 * La cartelera del cine: cada trabajo es una función. Cambiar una película es
 * tocar solo este archivo.
 *
 * Todo sale de lo que ya está publicado (el perfil, la trayectoria y las notas
 * del logbook). Donde no hay un dato, como el año de un trabajo, no se inventa.
 * La Ventanita no está: sigue siendo sorpresa.
 */

export type Scene =
  /** Una foto proyectada, con subtítulo. `contain` para las verticales. */
  | {
      kind: "frame";
      src: string;
      alt: string;
      subtitle?: string;
      fit?: "cover" | "contain";
    }
  /** roki dibujándose en la pantalla. */
  | { kind: "draw"; subtitle?: string }
  /** Un video de YouTube que se proyecta al darle play. */
  | { kind: "video"; youtubeId: string; title: string; subtitle?: string }
  /** Un intertítulo, como en el cine mudo. */
  | { kind: "card"; text: string };

export type Credit = { role: string; names: readonly string[] };

export type Screening = {
  slug: string;
  title: string;
  /** Vacío si no se sabe: no se inventa. */
  year?: string;
  genre: string;
  /** Una línea, como en la cartelera de un diario. */
  logline: string;
  scenes: readonly Scene[];
  credits: readonly Credit[];
  /** A dónde ir después de verla: el trabajo de verdad. */
  exit?: { label: string; href: string; external?: boolean };
};

const LINKEDIN = "https://www.linkedin.com/in/joaquin-peralta-perez/";
const GITHUB = "https://github.com/roahoki";
const INSTAGRAM = "https://www.instagram.com/roahoki/";
const WHATSAPP = "https://wa.link/ht8ioc";

export const screenings: readonly Screening[] = [
  {
    slug: "soy-un-fatalista",
    title: "Soy un fatalista",
    year: "2026",
    genre: "drama musical",
    logline:
      "El disco de easykid como una sala que se rompe: cada tema quiebra el vidrio desde donde tocas.",
    scenes: [
      {
        kind: "frame",
        src: "/labs/cine/fatalista-portada.jpg",
        alt: "La portada de Soy un fatalista, fuera de foco, con TOCA PARA ENTRAR",
        subtitle: "Todo fuera de foco, menos la invitación a entrar.",
      },
      {
        kind: "frame",
        src: "/labs/cine/fatalista-down.jpg",
        alt: "La historia de Down, con el vidrio quebrado sobre la foto",
        subtitle: "Cada tema quiebra el vidrio desde donde tocas.",
      },
      {
        kind: "frame",
        src: "/labs/cine/fatalista-historia.jpg",
        alt: "Una historia más adelante, con más grietas",
        subtitle: "Las grietas se acumulan. No se curan al volver.",
      },
    ],
    credits: [
      { role: "Dirección, diseño y código", names: ["roahoki"] },
      { role: "Música", names: ["easykid, Soy un fatalista (2026)"] },
      {
        role: "Efectos",
        names: ["Vidrio en WebGL hecho a mano", "Sonido sintetizado en vivo"],
      },
      { role: "Formato", names: ["Propuesta no oficial"] },
    ],
    exit: { label: "entrar a la sala", href: "/soy-un-fatalista" },
  },
  {
    slug: "roki",
    title: "roki",
    year: "2026",
    genre: "animación",
    logline: "Una R escrita a pulso que se infla y se vuelve alguien.",
    scenes: [
      {
        kind: "frame",
        src: "/labs/cine/roki-papel.jpg",
        alt: "roki dibujado con lápiz en una hoja cuadriculada, con la palabra roahoki debajo",
        subtitle: "Primero fue un dibujo en una hoja cuadriculada.",
        fit: "contain",
      },
      {
        kind: "draw",
        subtitle: "Después, un trazo que se dibuja solo.",
      },
      {
        kind: "frame",
        src: "/labs/cine/roki-portada.jpg",
        alt: "roki al centro de la portada de roahoki, sobre negro",
        subtitle: "Hoy está al centro del sitio, y mira al cursor.",
        fit: "contain",
      },
    ],
    credits: [
      { role: "Trazo", names: ["La mano de Joaquín"] },
      { role: "Animación", names: ["GSAP, MorphSVG, DrawSVG"] },
    ],
    exit: { label: "ver a roki", href: "/portada" },
  },
  {
    slug: "muscle-up",
    title: "Muscle up",
    year: "2026",
    genre: "documental",
    logline:
      "El primero libre fue el 4 de septiembre. Desde entonces, cada uno anotado en una hoja que se moja cuando llueve.",
    scenes: [
      {
        kind: "frame",
        src: "/labs/cine/muscleup-barra.jpg",
        alt: "Joaquín arriba de la barra, en pleno muscle up",
        subtitle: "4 de septiembre de 2026. El primero libre.",
        fit: "contain",
      },
      {
        kind: "frame",
        src: "/labs/cine/muscleup-hoja.jpg",
        alt: "Una hoja cuadriculada, rota y manchada, con el conteo de muscle ups escrito a mano",
        subtitle: "Cada uno, anotado a mano. La meta: cien.",
        fit: "contain",
      },
    ],
    credits: [
      { role: "Protagonista", names: ["Joaquín"] },
      { role: "Locación", names: ["La barra", "El baúl del patio"] },
    ],
    exit: {
      label: "leer la nota",
      href: "/logbook/por-fin-saque-el-muscle-up",
    },
  },
  {
    slug: "clases",
    title: "Estructuras de datos",
    genre: "cine educativo",
    logline:
      "Más de cuatro años enseñando programación en la PUC. Ninguna pregunta es tonta.",
    scenes: [
      {
        kind: "video",
        youtubeId: "OtfZFL0bfXQ",
        title: "Clase de estructuras de datos",
        subtitle: "Una clase, en la pantalla grande.",
      },
      {
        kind: "card",
        text: "Cada persona tiene su propia forma de entender las cosas.",
      },
    ],
    credits: [
      {
        role: "Coordinador general",
        names: ["Arquitectura de Computadores, PUC"],
      },
      {
        role: "Ayudante",
        names: [
          "Estructuras de Datos",
          "Programación Avanzada",
          "Tecnologías y Aplicaciones Web",
        ],
      },
    ],
    exit: { label: "pedir una clase", href: WHATSAPP, external: true },
  },
  {
    slug: "biomechanics",
    title: "Biomechanics.wav",
    genre: "arte y tecnología",
    logline:
      "El sitio oficial de un proyecto artístico-tecnológico, de punta a punta.",
    scenes: [
      {
        kind: "card",
        text: "Todas las decisiones técnicas, de la base de datos al SEO.",
      },
    ],
    credits: [
      { role: "Desarrollo fullstack", names: ["roahoki"] },
      { role: "Stack", names: ["Next.js", "Supabase", "Clerk"] },
      { role: "Incluye", names: ["Back-office", "SEO"] },
    ],
    exit: {
      label: "ver el sitio",
      href: "https://www.biomechanics.cl/links",
      external: true,
    },
  },
  {
    slug: "creditos",
    title: "Créditos",
    genre: "trayectoria",
    logline: "Todo lo anterior, en orden de aparición.",
    scenes: [
      {
        kind: "card",
        text: "Joaquín Peralta Pérez, ingeniero de software.",
      },
    ],
    credits: [
      {
        role: "Ingeniero de software",
        names: ["Buk, equipo de Cultura", "Ruby on Rails"],
      },
      {
        role: "Software engineer trainee",
        names: ["Atipicus", "Agentes de IA para la salud, en Google Cloud"],
      },
      { role: "Desarrollo fullstack", names: ["Biomechanics.wav"] },
      {
        role: "Freelance fullstack",
        names: ["Plataforma de apuestas deportivas", "React, Node.js, AWS"],
      },
      {
        role: "Líder técnico mobile",
        names: ["Mesti", "Tres apps en React Native"],
      },
      {
        role: "Docencia",
        names: ["Pontificia Universidad Católica de Chile"],
      },
      {
        role: "Dónde encontrarlo",
        names: ["LinkedIn", "GitHub", "Instagram"],
      },
    ],
    exit: { label: "escribirle por LinkedIn", href: LINKEDIN, external: true },
  },
];

/** Los links de la sala, fuera de la pantalla. */
export const houseLinks = [
  { label: "instagram", href: INSTAGRAM },
  { label: "github", href: GITHUB },
  { label: "linkedin", href: LINKEDIN },
] as const;

export function findScreening(slug: string) {
  return screenings.find((screening) => screening.slug === slug);
}
