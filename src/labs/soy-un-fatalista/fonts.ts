import { Anton, Special_Elite } from "next/font/google";

// La condensada negra de la gráfica de la gira (fechas, estadio, precios).
export const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--suf-font-display",
  display: "swap",
});

// Máquina de escribir gastada, como las letras pegadas de un fanzine.
export const typewriter = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--suf-font-typewriter",
  display: "swap",
});
