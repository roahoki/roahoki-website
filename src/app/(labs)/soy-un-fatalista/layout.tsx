import type { Metadata, Viewport } from "next";
import { display, typewriter } from "@/labs/soy-un-fatalista/fonts";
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
  title: "Down · Soy un fatalista (fanzine no oficial)",
  description:
    "Fanzine no oficial sobre Down, el primer tema de Soy un fatalista de easykid.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#e8e4da",
};

export default function SoyUnFatalistaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${display.variable} ${typewriter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
