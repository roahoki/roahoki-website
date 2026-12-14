// Contenido de las historias, separado del diseño. Las letras son citas
// cortas: ninguna canción se transcribe entera.

export const album = {
  title: "Soy un fatalista",
  artist: "easykid",
  year: 2026,
  // El link oficial para escuchar el disco, el mismo del sitio del artista.
  listenUrl: "https://link.fans/easykid-suf",
} as const;

export const fragment = {
  src: "/labs/soy-un-fatalista/down-fragment.mp3",
  // Del segundo 55 al 85 de Down: el tramo más fuerte según el volumen del
  // archivo. Se cortó por frames del MP3, sin recodificar.
  from: 55,
  seconds: 30,
} as const;

export type Track = {
  number: string;
  title: string;
  /** Una línea corta de la letra; null mientras Joaquín no elija una. */
  quote: string | null;
  photo: string;
  /**
   * Punto de la foto que no se puede cortar. Las fotos son cuadradas: en
   * celular se recortan los lados y en escritorio arriba y abajo, así que un
   * solo `object-position` sirve para los dos.
   */
  focus: string;
};

const photo = (name: string) => `/labs/soy-un-fatalista/sala/${name}.webp`;

/**
 * Los temas en el orden del disco, con las fotos en el orden en que la sala
 * se rompe: blanca e intacta, el bate, el hacha, los escombros, el edificio
 * abandonado y la oscuridad.
 */
export const tracks: Track[] = [
  {
    number: "01",
    title: "Down",
    quote: "no sé tú, pero yo me siento down",
    photo: photo("down"),
    focus: "45% 25%",
  },
  {
    number: "02",
    title: "Y si peleamos",
    // TODO: elegir la cita.
    quote: null,
    photo: photo("y-si-peleamos"),
    focus: "35% 40%",
  },
  {
    number: "03",
    title: "Untitled Song",
    // TODO: elegir la cita.
    quote: null,
    photo: photo("untitled-song"),
    focus: "62% 45%",
  },
  {
    number: "04",
    title: "Carnaval",
    quote: "soy mi peor enemigo",
    photo: photo("carnaval"),
    focus: "62% 45%",
  },
  {
    number: "05",
    title: "Nada",
    quote: "egoísta, fatalista, patán",
    photo: photo("nada"),
    focus: "50% 30%",
  },
  {
    number: "06",
    title: "Bluyineo",
    // TODO: elegir la cita.
    quote: null,
    photo: photo("bluyineo"),
    focus: "55% 55%",
  },
  {
    number: "07",
    title: "Herida de Gravedad",
    // TODO: elegir la cita.
    quote: null,
    photo: photo("herida-de-gravedad"),
    focus: "55% 60%",
  },
  {
    number: "08",
    title: "Joven Promesa",
    // TODO: elegir la cita.
    quote: null,
    photo: photo("joven-promesa"),
    focus: "45% 55%",
  },
];

// La portada: la sala blanca todavía intacta, desenfocada.
export const intro = { photo: photo("entrada"), focus: "48% 40%" } as const;
export const outro = { photo: photo("cierre"), focus: "55% 55%" } as const;

/** El cierre: la línea de Nada que dice el título entero, en tres renglones. */
export const outroLines = ["Soy un fatalista,", "un egoísta", "y un patán"];

/** Entrada, los ocho temas y el cierre. */
export const storyCount = tracks.length + 2;
