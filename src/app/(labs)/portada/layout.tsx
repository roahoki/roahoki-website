import type { Metadata, Viewport } from "next";
import { bricolage } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "@/labs/portada/styles.css";

/**
 * Raíz propia del laboratorio: su estética no toca el resto del sitio.
 *
 * No se indexa: es un borrador del inicio de roahoki.com. Cuando quede, una
 * PR de núcleo la pasa a `/`.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "roahoki",
  description: "Joaquín Peralta: trabajos, laboratorios y logbook.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#050505",
};

export default function PortadaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={bricolage.variable}>
      <body>{children}</body>
    </html>
  );
}
