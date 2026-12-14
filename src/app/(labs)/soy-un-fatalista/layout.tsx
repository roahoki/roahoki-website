import type { Metadata, Viewport } from "next";
import { display, mono } from "@/labs/soy-un-fatalista/fonts";
import { siteUrl } from "@/lib/site";
import "@/labs/soy-un-fatalista/styles.css";

/**
 * Raíz propia del laboratorio: su estética no toca el resto del sitio.
 *
 * No se indexa: es una propuesta no oficial que usa material del artista, y no
 * tiene que aparecer en un buscador como si fuera suya.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Soy un fatalista · la sala que se rompe (no oficial)",
  description:
    "Propuesta no oficial: Soy un fatalista de easykid en historias, una sala que se rompe tema a tema.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#0a0b0b",
  // Sin zoom con doble toque: los toques pasan de historia.
  maximumScale: 1,
};

export default function SoyUnFatalistaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
