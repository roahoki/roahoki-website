import type { Metadata, Viewport } from "next";
import { hand, logo, sans } from "@/labs/laventanita/fonts";
import { siteUrl } from "@/lib/site";
import "@/labs/laventanita/styles.css";

/**
 * Raíz propia del laboratorio: su estética no toca el resto del sitio.
 *
 * No se indexa: es una propuesta para La Ventanita que todavía no han visto, y
 * no tiene que aparecer en un buscador como si fuera su sitio.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "La Ventanita · heladería artesanal al paso",
  description:
    "Propuesta no oficial de sitio para La Ventanita, heladería en Barrio Italia y General Holley.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#1a2aa6",
};

export default function LaVentanitaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${sans.variable} ${logo.variable} ${hand.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
