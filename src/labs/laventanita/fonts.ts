import { DM_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";

// Tres voces que conviven, como en heist.co (ver project-guide/inspo):

// La grotesca gruesa en minúscula es la de sus historias ("sabores del día",
// la lista de sabores): la voz descarada y la de los nombres.
export const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "800", "900"],
  variable: "--lv-font-sans",
  display: "swap",
});

// Una serif angosta para las frases: la voz elegante, la de la moda.
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--lv-font-serif",
  display: "swap",
});

// Una mono chica para los datos: horario, etiquetas, direcciones.
export const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--lv-font-mono",
  display: "swap",
});
