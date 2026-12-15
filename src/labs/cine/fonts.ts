import { IBM_Plex_Mono, Instrument_Serif } from "next/font/google";

// Los títulos: una serif de cartel de cine, con su itálica para los
// subtítulos y el FIN.
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--cine-font-serif",
  display: "swap",
});

// La letra de la boletería y de los créditos: el rol en mayúsculas chicas.
export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--cine-font-mono",
  display: "swap",
});
