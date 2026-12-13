// Contenido del fanzine, separado del diseño. Las letras son citas cortas:
// la canción entera no se transcribe.

export const album = {
  title: "Soy un fatalista",
  artist: "easykid",
  year: 2026,
  // El link oficial para escuchar el disco, el mismo del sitio del artista.
  listenUrl: "https://link.fans/easykid-suf",
} as const;

export const track = {
  number: "01",
  of: "08",
  title: "Down",
  fragment: {
    src: "/labs/soy-un-fatalista/down-fragment.mp3",
    // Del segundo 55 al 85 de la canción: el tramo más fuerte según el volumen
    // del archivo. Se cortó por frames del MP3, sin recodificar.
    from: 55,
    seconds: 30,
  },
} as const;

/** El coro recortado en tiras, como letras pegadas de revista. */
export const chorusStrips = ["no sé tú,", "pero yo", "me siento", "down"];

export const quotes = {
  portrait: "el corazón se siente low",
  outro: "¿qué importa-ta-ta-ta?",
} as const;
