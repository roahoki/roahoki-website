import { Gochi_Hand, Inter_Tight, Leckerli_One } from "next/font/google";

// Inter Tight en negrita y minúscula: es el tono de sus posts ("pie de limón",
// "Ubicación"), una grotesca apretada que se lee a la moda.
export const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "800"],
  variable: "--lv-font-sans",
  display: "swap",
});

// TODO: reemplazar por el logo real en SVG. Leckerli One es un sustituto que
// se parece en el rebote de las letras, no el dibujo de su marca.
export const logo = Leckerli_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--lv-font-logo",
  display: "swap",
});

// La letra de plumón con que escriben los sabores en el vidrio de la vitrina.
export const hand = Gochi_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--lv-font-hand",
  display: "swap",
});
