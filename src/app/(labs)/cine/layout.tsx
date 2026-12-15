import type { Metadata, Viewport } from "next";
import { mono, serif } from "@/labs/cine/fonts";
import { siteUrl } from "@/lib/site";
import "@/labs/cine/styles.css";

/**
 * Raíz propia del laboratorio: su estética no toca el resto del sitio.
 *
 * No se indexa mientras sea un experimento: el portafolio como ir al cine.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "roahoki · cine",
  description: "Los trabajos de Joaquín Peralta, en cartelera.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#070707",
};

export default function CineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
