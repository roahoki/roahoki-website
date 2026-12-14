import { Archivo, IBM_Plex_Mono } from "next/font/google";

// La grotesca negra y angosta de soyunfatalista.net y de la gráfica de la
// gira. Archivo trae el eje de ancho: se usa angosta y en su peso más negro.
export const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--suf-font-display",
  display: "swap",
});

// Los rótulos chicos, como la fecha que imprime una cámara compacta.
export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--suf-font-mono",
  display: "swap",
});
